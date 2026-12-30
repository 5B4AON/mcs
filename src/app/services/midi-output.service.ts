/**
 * Morse Code Studio
 */

import { resolveMidiPort } from './midi-device-match';
import { Injectable, OnDestroy, NgZone, effect, signal, untracked } from '@angular/core';
import { SettingsService } from './settings.service';
import { MORSE_TABLE, timingsFromWpm, adjustGapTimings } from '../morse-table';
import type { MidiOutputMapping } from '../components/settings-items/midi-output/midi-output-item.model';
import { keyInputId } from './key-input-id';
import { midiOutputInputId, passesThrough, takesInput } from './midi-output-inputs';
import { planPaddleContacts } from './paddle-simulation';
import type { PaddleContactEvent } from './paddle-contacts';
import { SendPracticeGateService } from './send-practice-gate.service';
import { LoopDetectionService } from './loop-detection.service';

/** A character waiting to be sent through one mapping */
interface QueuedChar {
  char: string;
  source: 'rx' | 'tx';
  /** Id of the input it came from (see `midi-output-inputs.ts`) */
  inputId: string;
  /** Speed it arrived at (relay) */
  wpm?: number;
  /** When it should start (page clock, ms), from the encoder's timeline */
  startAt?: number;
  /** Taken back before it started */
  dropped?: boolean;
}

/** What one mapping is sending. Every mapping has its own, because every external keyer runs at its own speed. */
interface Lane {
  queue: QueuedChar[];
  /** The character taken from the queue: waiting for its start, or being sent */
  current: QueuedChar | null;
  running: boolean;
  /** Where the next character may start (page clock, ms): the end of the last one with its gap */
  nextStart: number;
  /** Changes when what is being sent must stop between two contacts or elements */
  cut: number;
  /** Time of the last contact handed over for a letter that goes out contact by contact */
  letterHandedTo: number | null;
  /** Cuts the wait of a word gap short */
  wakeGap: (() => void) | null;
  /** Contacts of passed-through paddles that are closed now */
  contacts: Set<string>;
  /** Text is refused until then (page clock, ms): the paddle was used a moment ago */
  mutedUntil: number;
  /** Contacts are sent `tailShift` ms late until then, behind the last contacts of an interrupted letter */
  tailEnd: number;
  tailShift: number;
  lastContactAt: number;
}

/**
 * MIDI note name lookup (scientific pitch notation).
 */
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Convert a MIDI note number (0-127) to a human-readable name.
 * @example midiOutputNoteName(60) → "C4"
 * @example midiOutputNoteName(69) → "A4"
 */
export function midiOutputNoteName(note: number): string {
  if (note < 0 || note > 127) return '—';
  const octave = Math.floor(note / 12) - 1;
  return `${NOTE_NAMES[note % 12]}${octave}`;
}

/**
 * Build a MIDI note number from a note name index (0-11) and octave (-1 to 9).
 * @returns MIDI note number 0-127, or -1 if invalid
 */
export function noteFromNameAndOctave(noteIndex: number, octave: number): number {
  const note = (octave + 1) * 12 + noteIndex;
  return (note >= 0 && note <= 127) ? note : -1;
}

/**
 * Extract note name index (0-11) from a MIDI note number.
 */
export function noteNameIndex(note: number): number {
  return note % 12;
}

/**
 * Extract octave from a MIDI note number.
 */
export function noteOctave(note: number): number {
  return Math.floor(note / 12) - 1;
}

/**
 * MIDI Output Service — sends MIDI note-on/note-off messages to key external hardware.
 *
 * Use case: connect an Arduino Pro Micro running the MIDIUSB library.
 * The Arduino's digital pins can then be wired to keying circuits,
 * paddle inputs, or other CW hardware for real-time, zero-latency
 * interfacing with the application.
 *
 * Multiple output mappings are supported, each targeting a specific MIDI
 * device, channel, note, and mode (straight key or paddle), and each listing
 * the inputs it sends (`inputs`, see `midi-output-inputs.ts`); nothing else
 * reaches it.
 *
 * **Straight Key** mappings send one note. Keys (keyboard, mouse, touch, MIDI,
 * serial) are followed live through `keyDown()`/`keyUp()`; text (encoder,
 * relay, decoders) is played element by element at its own speed.
 *
 * **Paddle** mappings send the dit and the dah contact of a paddle to an
 * external keyer, which makes the elements itself. There is no feedback from
 * that keyer, so what is sent must fit its mode and speed:
 *  - *Passthrough* (`passthroughInputs`): `paddleContact()` sends the contacts
 *    of a paddle as they open and close, while the app decodes the same paddle
 *    in parallel. Using the paddle takes the output over from waiting text.
 *  - Everything else is decoded first and each letter is keyed the way a hand
 *    would in the mapping's own `paddleMode` and `wpm`
 *    (`planPaddleContacts(..., 'keyer')`: H is one held dit, C a squeeze).
 *
 * MIDI access is independent of the audio start/stop lifecycle. It starts
 * when the user enables MIDI output and stays alive across audio restarts
 * and browser refreshes (Chrome remembers the grant).
 *
 * The service shares the same Web MIDI access obtained by MidiInputService.
 * It enumerates MIDI *output* ports and allows the user to select one.
 *
 * Chromium-only: Web MIDI API is available in Chrome, Edge, and Opera.
 */
@Injectable({ providedIn: 'root' })
export class MidiOutputService implements OnDestroy {
  /** Whether Web MIDI API is available in this browser */
  readonly supported = 'requestMIDIAccess' in navigator;

  /** Available MIDI output devices (populated after start) */
  readonly midiOutputs = signal<{ id: string; name: string }[]>([]);

  /** True when MIDI access has been granted and an output port is available */
  readonly connected = signal(false);

  /** Last error message */
  readonly lastError = signal('');

  /** True while MIDI output has active notes held (keying) */
  readonly isSending = signal(false);

  /**
   * Holdoff timer — keeps isSending() true for a few ms after the last
   * note-off. The physical MIDI-to-electrical bus has settling time:
   * the Arduino/optocoupler de-energise, the bus voltage drops, and
   * the input sampling circuit needs time to stop seeing the signal.
   * Without this holdoff, a fast key-up → loopback echo can sneak
   * through the isSending() gate before the bus has fully settled.
   *
   * *** DO NOT REMOVE OR SHORTEN THIS HOLDOFF ***
   * It prevents feedback loops that can lock the MIDI output in a
   * permanent keying state.
   */
  private isSendingHoldoff: ReturnType<typeof setTimeout> | null = null;

  /**
   * Holdoff duration in milliseconds.  Empirically tested: 30 ms
   * covers typical Arduino + optocoupler settling plus USB MIDI
   * round-trip jitter (8-12 ms).
   */
  private static readonly SENDING_HOLDOFF_MS = 30;

  private midiAccess: MIDIAccess | null = null;
  private started = false;
  private startingPromise: Promise<void> | null = null;

  /**
   * Notes that are on, or handed over to go on, by output, channel and note, so they can be released on
   * the right port even if the settings change meanwhile. `offHandedOver`: its note-off is already placed.
   */
  private activeNotes = new Map<string, {
    note: number; channel: number; output: MIDIOutput; seq: number; at: number; offHandedOver: boolean;
  }>();

  /** Numbers the note-ons, so a note-off that was placed ahead of time does not release a later note-on of the same note */
  private noteSeq = 0;

  /**
   * Notes held by keys and passed-through paddles, by output, channel and note, with everyone who holds them.
   * A note goes off when its last holder lets go, so one key never releases a note another still holds.
   */
  private holds = new Map<string, { note: number; channel: number; output: MIDIOutput; holders: Set<string> }>();

  /**
   * A note is placed this far ahead of its start (ms). Web MIDI delivers a message with a timestamp at that
   * time, which is exact, but a message that has been handed over cannot be taken back (Chrome has no
   * `clear()`), so it is kept short. A letter for an external keyer is handed over whole instead, unless a
   * passed-through paddle may have to interrupt it.
   */
  private static readonly LEAD_MS = 40;

  private readonly lanes = new Map<number, Lane>();

  /** Keep-alive timer — periodically refreshes output list */
  private keepAliveTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private settings: SettingsService,
    private zone: NgZone,
    private sendPracticeGate: SendPracticeGateService,
    private loopDetection: LoopDetectionService,
  ) {
    // Lanes and held notes belong to a mapping by its position: start clean when the mappings change
    let mappings = settings.settings().midiOutputMappings;
    effect(() => {
      const now = settings.settings().midiOutputMappings;
      if (now === mappings) return;
      mappings = now;
      untracked(() => this.releaseAll());
    });
    // A note left on when the page goes away would keep the external keyer sending
    window.addEventListener('pagehide', this.pageHideHandler);
  }

  private readonly pageHideHandler = (): void => this.releaseAll();

  ngOnDestroy(): void {
    window.removeEventListener('pagehide', this.pageHideHandler);
    this.shutdown();
  }

  /**
   * Request MIDI access and start. Called when the user enables MIDI output.
   */
  async start(): Promise<void> {
    if (!this.supported) {
      this.lastError.set('Web MIDI API is not supported in this browser. Use Chrome or Edge.');
      return;
    }
    if (this.started) return;

    if (this.startingPromise) {
      await this.startingPromise;
      return;
    }

    this.startingPromise = this.doStart();
    try {
      await this.startingPromise;
    } finally {
      this.startingPromise = null;
    }
  }

  private async doStart(): Promise<void> {
    try {
      this.midiAccess = await (navigator as any).requestMIDIAccess({ sysex: false });
      this.started = true;
      this.lastError.set('');

      // Install state-change handler — handles hot-plug of MIDI devices
      this.installStateChangeHandler();

      // Enumerate whatever is already available
      this.refreshOutputs();
      this.updateConnected();

      this.installKeepAlive();
    } catch (err: any) {
      const msg = err?.message || String(err);
      this.zone.run(() => {
        this.lastError.set(`MIDI access denied: ${msg}`);
        this.connected.set(false);
      });
    }
  }

  /** Full shutdown — tear down everything including MIDI access */
  shutdown(): void {
    if (!this.started) return;
    this.releaseAll();
    this.clearKeepAlive();

    if (this.midiAccess) {
      this.midiAccess.onstatechange = null;
      this.midiAccess = null;
    }

    this.started = false;
    this.zone.run(() => {
      this.connected.set(false);
      this.midiOutputs.set([]);
    });
  }

  /** Re-resolve the connected state (e.g. after settings change) */
  reattach(): void {
    if (this.started) {
      this.updateConnected();
    }
  }

  /**
   * Enumerate available MIDI output devices without starting the full
   * service pipeline. Used by the settings UI to populate device
   * dropdowns even when MIDI output is disabled.
   */
  async enumerateDevices(): Promise<void> {
    if (!this.supported) {
      this.lastError.set('Web MIDI API is not supported in this browser. Use Chrome or Edge.');
      return;
    }
    // If already started, devices are already populated
    if (this.started && this.midiAccess) {
      this.refreshOutputs();
      return;
    }
    try {
      const access = await (navigator as any).requestMIDIAccess({ sysex: false });
      const outputs: { id: string; name: string }[] = [];
      for (const output of access.outputs.values()) {
        if (output.state === 'connected') {
          outputs.push({ id: output.id, name: output.name || `MIDI Output ${output.id}` });
        }
      }
      this.zone.run(() => {
        this.midiOutputs.set(outputs);
        this.lastError.set('');
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.zone.run(() => this.lastError.set(`MIDI access denied: ${message}`));
    }
  }

  // ---- Text and decoded characters ----

  /**
   * Send a character through every mapping that has its input ticked.
   *
   * Keys are left out where they already went out by themselves: a Straight Key mapping follows them live
   * (`keyDown()`), a passed-through paddle sends its contacts (`paddleContact()`).
   *
   * @param char     The character (e.g. 'A', ' ', '<SK>')
   * @param source   'rx' or 'tx' — checked against each mapping's forward setting
   * @param from     'encoder' for typed text and practice, else the decoded entry's input path or relay flag
   * @param wpm      Speed the character arrived at (relay); used by Straight Key mappings only
   * @param startAt  When it should start sounding (page clock, ms), from the encoder's timeline. Without it
   *                 the character follows the one before it.
   */
  forwardChar(
    char: string, source: 'rx' | 'tx', from: 'encoder' | { inputPath?: string; fromRtdb?: boolean },
    wpm?: number, startAt?: number,
  ): void {
    if (!this.isActive()) return;
    const inputId = from === 'encoder' ? from : midiOutputInputId(from);
    if (!inputId) return;
    const path = from === 'encoder' ? undefined : from.inputPath;
    this.settings.settings().midiOutputMappings.forEach((mapping, index) => {
      if (!takesInput(mapping, inputId, source)) return;
      const sentLive = mapping.mode === 'straightKey' ? keyInputId(path) !== null : passesThrough(mapping, path);
      if (sentLive) return;
      const lane = this.laneOf(index);
      // The paddle has the output: text that comes meanwhile is not sent
      if (lane.contacts.size || performance.now() < lane.mutedUntil) return;
      lane.queue.push({ char, source, inputId, wpm, startAt });
      // If we're waiting through a word gap and a real character arrives, it plays immediately
      if (char !== ' ') lane.wakeGap?.();
      if (!lane.running) this.zone.runOutsideAngular(() => void this.processLane(lane, index));
    });
  }

  /** The encoder was stopped or cleared: its text that has not started yet is not sent. A letter that has started is finished. */
  dropEncoderText(): void {
    for (const lane of this.lanes.values()) {
      lane.queue = lane.queue.filter(entry => entry.inputId !== 'encoder');
      if (lane.current?.inputId === 'encoder') lane.current.dropped = true;
    }
  }

  private laneOf(index: number): Lane {
    let lane = this.lanes.get(index);
    if (!lane) {
      lane = {
        queue: [], current: null, running: false, nextStart: 0, cut: 0, letterHandedTo: null, wakeGap: null,
        contacts: new Set(), mutedUntil: 0, tailEnd: 0, tailShift: 0, lastContactAt: 0,
      };
      this.lanes.set(index, lane);
    }
    return lane;
  }

  /** Drop everything a lane has waiting and stop what it is sending at the next contact or element */
  private emptyLane(lane: Lane): void {
    lane.queue = [];
    if (lane.current) lane.current.dropped = true;
    lane.cut++;
    lane.nextStart = 0;
    lane.wakeGap?.();
  }

  private async processLane(lane: Lane, index: number): Promise<void> {
    lane.running = true;
    try {
      while (lane.queue.length) {
        const entry = lane.queue.shift()!;
        const mapping = this.settings.settings().midiOutputMappings[index];
        if (!mapping?.enabled || !this.isActive()) continue;
        lane.current = entry;
        if (mapping.mode === 'paddle') await this.sendToKeyer(lane, mapping, entry);
        else await this.playElements(lane, mapping, entry);
      }
    } finally {
      lane.current = null;
      lane.running = false;
    }
  }

  /**
   * Send one character to the external keyer of a Paddle mapping: the contacts a hand would make in the
   * mapping's paddle mode and speed. The keyer makes the elements, so nothing here depends on the speed the
   * character was typed or keyed at; when that is faster, the characters wait and none is lost.
   */
  private async sendToKeyer(lane: Lane, mapping: MidiOutputMapping, entry: QueuedChar): Promise<void> {
    const timings = adjustGapTimings(timingsFromWpm(mapping.wpm), mapping.wpm, entry.source, this.settings.settings());
    if (entry.char === ' ') {
      // The mapping's own word gap, or a longer one from Farnsworth
      const wordGap = Math.max(timings.interWord, mapping.wordGap * timings.dit);
      lane.nextStart = Math.max(lane.nextStart, performance.now()) + wordGap - timings.interChar;
      return;
    }
    const morse = MORSE_TABLE[entry.char];
    if (!morse) return;

    const planned = Math.max(entry.startAt ?? 0, lane.nextStart, performance.now() + 2);
    await this.sleepUntil(planned - MidiOutputService.LEAD_MS);
    if (entry.dropped) return;
    const output = this.getOutputForDevice(mapping.deviceId);
    if (!output) return;

    const begin = Math.max(planned, performance.now() + 2);
    const length = Array.from(morse).reduce(
      (sum, element) => sum + (element === '.' ? timings.dit : timings.dah), (morse.length - 1) * timings.intraChar);
    lane.nextStart = begin + length + timings.interChar;

    // Handed over whole, the letter keeps its exact times even when the page is busy. Where a paddle may
    // interrupt it, it goes contact by contact, because a message that was handed over cannot be taken back.
    const interruptible = mapping.passthroughInputs.length > 0;
    const cut = lane.cut;
    const seqs = { dit: 0, dah: 0 };
    for (const step of planPaddleContacts(morse, mapping.paddleMode, timings, 'keyer')) {
      const at = begin + step.at;
      if (interruptible) {
        await this.sleepUntil(at - MidiOutputService.LEAD_MS);
        if (lane.cut !== cut) return;
        lane.letterHandedTo = at;
      }
      const note = step.side === 'dit' ? mapping.value : mapping.dahValue;
      if (step.down) seqs[step.side] = this.sendNoteOn(note, 127, mapping.channel, output, at);
      else this.sendNoteOff(note, mapping.channel, output, at, seqs[step.side]);
    }
  }

  /**
   * Play one character of text through a Straight Key mapping, one note per dit or dah.
   *
   * Uses the speed it arrived at if there is one and the override setting is off; otherwise the local
   * encoder speed.
   */
  private async playElements(lane: Lane, mapping: MidiOutputMapping, entry: QueuedChar): Promise<void> {
    const { char, source, wpm, startAt } = entry;
    const s = this.settings.settings();
    const effectiveWpm = (wpm && !s.midiOutputOverrideWpm) ? wpm : s.encoderWpm;
    const timings = adjustGapTimings(timingsFromWpm(effectiveWpm), effectiveWpm, source, s);

    if (char === ' ') {
      // With a start time the encoder's timeline already holds the gap. Without one the gap is added to the
      // timeline, unless a real character arrives first: then that character plays as soon as the one before
      // it is done, as it always did.
      if (startAt === undefined) {
        const gapEnd = Math.max(lane.nextStart, performance.now()) + (timings.interWord - timings.interChar);
        const whole = await this.waitGap(lane, gapEnd - performance.now());
        if (whole) lane.nextStart = gapEnd;
      }
      return;
    }

    const morse = MORSE_TABLE[char];
    if (!morse || mapping.value < 0) return;
    const cut = lane.cut;

    // The character starts at the time it was given, or after the one before it; never in the past
    const now = performance.now();
    let begin = Math.max(startAt ?? lane.nextStart, now + 2);
    let offset = 0;

    for (let i = 0; i < morse.length; i++) {
      const duration = morse[i] === '.' ? timings.dit : timings.dah;

      // Wake a little before the element is due and place its note-on and note-off at exact times
      let at = begin + offset;
      await this.sleepUntil(at - MidiOutputService.LEAD_MS);
      if (lane.cut !== cut || (i === 0 && entry.dropped)) return;
      // The page stalled for longer than the lead: carry on from now, keeping the length of the element
      const late = performance.now() + 1 - at;
      if (late > 0) {
        begin += late;
        at += late;
      }

      const output = this.getOutputForDevice(mapping.deviceId);
      if (output) {
        const seq = this.sendNoteOn(mapping.value, 127, mapping.channel, output, at);
        this.sendNoteOff(mapping.value, mapping.channel, output, at + duration, seq);
      }

      offset += duration + (i < morse.length - 1 ? timings.intraChar : 0);
    }

    // The next character that has no start time of its own follows this one's letter gap
    lane.nextStart = begin + offset + timings.interChar;
    if (startAt === undefined) await this.sleepUntil(begin + offset - MidiOutputService.LEAD_MS);
  }

  private sleepUntil(atMs: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, Math.max(0, atMs - performance.now())));
  }

  /**
   * Wait for a word gap, unless `lane.wakeGap()` ends it because a character arrived.
   * Resolves true when the whole time passed, false when it was cut short.
   */
  private waitGap(lane: Lane, ms: number): Promise<boolean> {
    return new Promise<boolean>(resolve => {
      const timer = setTimeout(() => {
        lane.wakeGap = null;
        resolve(true);
      }, Math.max(0, ms));
      lane.wakeGap = () => {
        clearTimeout(timer);
        lane.wakeGap = null;
        resolve(false);
      };
    });
  }

  // ---- Keys and paddles, live ----

  /**
   * A key went down (a straight key, or an element of the app's own paddle keyer): send note-on through the
   * Straight Key mappings that have this input ticked, in time with the sidetone.
   *
   * Called by MorseDecoderService. Returns whether any mapping sends it.
   */
  keyDown(path: string, source: 'rx' | 'tx'): boolean {
    const inputId = keyInputId(path);
    if (!inputId || !this.isActive()) return false;
    let sent = false;
    for (const mapping of this.settings.settings().midiOutputMappings) {
      if (mapping.mode !== 'straightKey' || mapping.value < 0 || !takesInput(mapping, inputId, source)) continue;
      const output = this.getOutputForDevice(mapping.deviceId);
      if (!output) continue;
      this.hold(path, mapping.value, mapping.channel, output);
      sent = true;
    }
    return sent;
  }

  /** The key of this input went up: release what it holds. Safe to call when it holds nothing. */
  keyUp(path: string): void {
    this.letGo(path);
  }

  /** Release what all keys hold (the decoder was cleared and will not report their key-up). Paddle contacts stay. */
  releaseKeys(): void {
    const contacts = new Set([...this.lanes.values()].flatMap(lane => [...lane.contacts]));
    const keys = new Set([...this.holds.values()].flatMap(held => [...held.holders]).filter(h => !contacts.has(h)));
    keys.forEach(key => this.letGo(key));
  }

  /**
   * A paddle contact closed or opened: send it at once through the Paddle mappings that pass this paddle
   * through. The keyer services call this before their own keyer reacts, so the external keyer never waits
   * for the app. An opening contact is always honoured, whatever changed since it closed.
   */
  paddleContact(event: PaddleContactEvent): void {
    const { inputPath, element } = event;
    const holder = (index: number) => `${index}|${inputPath}|${element}`;

    if (!event.down) {
      for (const [index, lane] of this.lanes) {
        if (!lane.contacts.delete(holder(index))) continue;
        this.letGo(holder(index), this.contactTime(lane));
        // Text may use the output again after a word gap without the paddle
        if (!lane.contacts.size) {
          lane.mutedUntil = performance.now() + timingsFromWpm(this.settings.settings().keyerWpm).interWord;
        }
      }
      return;
    }

    const inputId = keyInputId(inputPath);
    const source = event.source;
    if (!inputId || !source || !this.isActive()) return;
    // The same limits as every other key: practice on this device only, and a detected feedback loop
    if (this.sendPracticeGate.blocked() || this.loopDetection.isSuppressed) return;
    this.settings.settings().midiOutputMappings.forEach((mapping, index) => {
      if (!passesThrough(mapping, inputPath) || !takesInput(mapping, inputId, source)) return;
      const note = element === 'dit' ? mapping.value : mapping.dahValue;
      const output = this.getOutputForDevice(mapping.deviceId);
      if (!output || note < 0) return;
      const lane = this.laneOf(index);
      this.interruptText(lane, mapping, output);
      lane.contacts.add(holder(index));
      this.hold(holder(index), note, mapping.channel, output, this.contactTime(lane));
    });
  }

  /** The paddle takes the output over: waiting text is dropped and a letter that is being keyed stops. */
  private interruptText(lane: Lane, mapping: MidiOutputMapping, output: MIDIOutput): void {
    this.emptyLane(lane);
    const handedTo = lane.letterHandedTo;
    if (handedTo === null) return;
    lane.letterHandedTo = null;
    const now = performance.now();
    const closed = [mapping.value, mapping.dahValue].flatMap(note => {
      const active = this.activeNotes.get(this.noteKey(note, mapping.channel, output));
      return active ? [active] : [];
    });
    if (!closed.length && handedTo <= now) return;
    // Contacts already handed over come first (up to LEAD_MS), then both contacts open, then the paddle
    const openAt = Math.max(now, handedTo + 1);
    closed.forEach(({ note, seq }) => this.sendNoteOff(note, mapping.channel, output, openAt, seq));
    lane.tailEnd = openAt + 1;
    lane.tailShift = lane.tailEnd - now;
  }

  /** When to send a contact that changes now: at once (undefined), or after the tail of an interrupted letter */
  private contactTime(lane: Lane): number | undefined {
    const now = performance.now();
    const at = Math.max(now < lane.tailEnd ? now + lane.tailShift : now, lane.lastContactAt);
    lane.lastContactAt = at;
    return at > now ? at : undefined;
  }

  /** `holder` (an input path or a paddle contact) holds a note: it goes on with its first holder */
  private hold(holder: string, note: number, channel: number, output: MIDIOutput, at?: number): void {
    const key = this.noteKey(note, channel, output);
    const held = this.holds.get(key);
    if (held) {
      held.holders.add(holder);
      return;
    }
    this.holds.set(key, { note, channel, output, holders: new Set([holder]) });
    this.sendNoteOn(note, 127, channel, output, at);
  }

  /** `holder` lets go of all its notes: each goes off with its last holder */
  private letGo(holder: string, at?: number): void {
    for (const [key, held] of this.holds) {
      if (!held.holders.delete(holder) || held.holders.size) continue;
      this.holds.delete(key);
      this.sendNoteOff(held.note, held.channel, held.output, at, this.activeNotes.get(key)?.seq);
    }
  }

  /**
   * Test a specific mapping — send a 1-second pulse on the given note/channel.
   * Called from the MIDI output edit modal's test button.
   */
  async testMapping(note: number, channel: number, deviceId: string = ''): Promise<void> {
    const output = this.getOutputForDevice(deviceId);
    if (!output || note < 0) return;
    this.sendNoteOn(note, 127, channel, output);
    await new Promise(resolve => setTimeout(resolve, 1000));
    this.sendNoteOff(note, channel, output);
  }

  // ---- Internal MIDI message methods ----

  private noteKey(note: number, channel: number, output: MIDIOutput): string {
    return `${output.id}:${channel}:${note}`;
  }

  /** Hand a message to the port. A port that went away must not break the key or keyer that is sending. */
  private transmit(output: MIDIOutput, message: number[], at?: number): void {
    try {
      if (at === undefined) output.send(message);
      else output.send(message, at);
    } catch {
      // Unplugged: the state-change handler updates the device list
    }
  }

  /** Send a note-on, now or (with `at`, the page clock in ms) at an exact time; returns its number for the matching note-off. */
  private sendNoteOn(note: number, velocity: number, channel: number, output: MIDIOutput, at?: number): number {
    if (note < 0 || note > 127) return 0;
    // MIDI note-on: 0x90 + channel (0-based)
    const status = 0x90 | ((channel - 1) & 0x0f);
    this.transmit(output, [status, note, velocity & 0x7f], at);
    const seq = ++this.noteSeq;
    this.activeNotes.set(this.noteKey(note, channel, output), {
      note, channel, output, seq, at: at ?? performance.now(), offHandedOver: false,
    });
    // Cancel any pending holdoff — we are actively sending again
    if (this.isSendingHoldoff) {
      clearTimeout(this.isSendingHoldoff);
      this.isSendingHoldoff = null;
    }
    this.isSending.set(true);
    return seq;
  }

  /**
   * Send a note-off, now or (with `at`) at an exact time. A note-off placed ahead of time passes `seq`, the
   * number of its note-on, and the note counts as held until that time; a later note-on of the same note
   * (placed before this one fired) keeps it held.
   */
  private sendNoteOff(note: number, channel: number, output: MIDIOutput, at?: number, seq?: number): void {
    if (note < 0 || note > 127) return;
    // MIDI note-off: 0x80 + channel (0-based)
    const status = 0x80 | ((channel - 1) & 0x0f);
    const key = this.noteKey(note, channel, output);
    if (at !== undefined && at > performance.now() + 1) {
      this.transmit(output, [status, note, 0], at);
      const active = this.activeNotes.get(key);
      if (active && active.seq === seq) active.offHandedOver = true;
      setTimeout(() => this.noteReleased(key, seq), at - performance.now());
      return;
    }
    // A time that has just come is still passed on: the note-on before it may have been placed at a time too
    this.transmit(output, [status, note, 0], at);
    this.noteReleased(key);
  }

  /** A note-off has taken effect: the note is no longer held, and the sending flag follows after its holdoff. */
  private noteReleased(key: string, seq?: number): void {
    if (seq !== undefined && this.activeNotes.get(key)?.seq !== seq) {
      // A later note-on holds the note, or everything was released meanwhile
      if (this.activeNotes.has(key)) return;
    }
    this.activeNotes.delete(key);
    if (this.activeNotes.size === 0) {
      // Don't clear isSending immediately — start a holdoff timer so
      // the physical bus has time to settle before MIDI input is unmuted.
      // If another note-on arrives before the holdoff expires, the timer
      // is cancelled in sendNoteOn and isSending stays true throughout.
      if (this.isSendingHoldoff) clearTimeout(this.isSendingHoldoff);
      this.isSendingHoldoff = setTimeout(() => {
        this.isSendingHoldoff = null;
        // Only clear if no notes were re-activated during the holdoff
        if (this.activeNotes.size === 0) {
          this.isSending.set(false);
        }
      }, MidiOutputService.SENDING_HOLDOFF_MS);
    }
  }

  /** Check whether MIDI output is globally active */
  private isActive(): boolean {
    if (!this.midiAccess) return false;
    const s = this.settings.settings();
    if (!s.midiOutputEnabled) return false;
    return true;
  }

  /** Forget all waiting text and release every note */
  private releaseAll(): void {
    for (const lane of this.lanes.values()) this.emptyLane(lane);
    this.lanes.clear();
    this.holds.clear();
    const now = performance.now();
    for (const { note, channel, output, at, offHandedOver } of this.activeNotes.values()) {
      const off = [0x80 | ((channel - 1) & 0x0f), note, 0];
      this.transmit(output, off);
      // A note-on that is placed but not due yet would come after this note-off
      if (!offHandedOver && at > now) this.transmit(output, off, at + 1);
    }
    this.activeNotes.clear();
    // Immediate clear — no holdoff needed when explicitly releasing all
    if (this.isSendingHoldoff) {
      clearTimeout(this.isSendingHoldoff);
      this.isSendingHoldoff = null;
    }
    this.isSending.set(false);
  }

  /**
   * Install the onstatechange handler on the current MIDIAccess object.
   * Extracted into its own method so it can be reused after re-acquisition.
   */
  private installStateChangeHandler(): void {
    if (!this.midiAccess) return;
    this.midiAccess.onstatechange = () => {
      this.zone.run(() => this.refreshOutputs());
      this.updateConnected();
      // Retry after short delays for ports that need time to settle
      // after a physical reconnection.
      for (const delay of [500, 1500]) {
        setTimeout(() => {
          if (this.started && this.midiAccess) {
            this.zone.run(() => this.refreshOutputs());
            this.updateConnected();
          }
        }, delay);
      }
    };
  }

  /** Populate the midiOutputs signal from current MIDI access state */
  private refreshOutputs(): void {
    if (!this.midiAccess) return;
    const outputs: { id: string; name: string }[] = [];
    for (const output of this.midiAccess.outputs.values()) {
      if (output.state === 'connected') {
        outputs.push({ id: output.id, name: output.name || `MIDI Output ${output.id}` });
      }
    }
    this.midiOutputs.set(outputs);
    this.connected.set(outputs.length > 0);
  }

  /**
   * Resolve a MIDI output port for the given device ID.
   * If deviceId is empty, returns the first available connected output; a saved id that no longer
   * exists resolves to the only connected output (see `resolveMidiPort()`).
   */
  getOutputForDevice(deviceId: string): MIDIOutput | null {
    if (!this.midiAccess) return null;
    const connected: MIDIOutput[] = [];
    for (const output of this.midiAccess.outputs.values()) {
      if (output.state === 'connected') connected.push(output);
    }
    return deviceId ? resolveMidiPort(deviceId, connected) : connected[0] ?? null;
  }

  /** Update the connected signal based on available outputs */
  private updateConnected(): void {
    if (!this.midiAccess) {
      this.zone.run(() => this.connected.set(false));
      return;
    }
    let hasOutput = false;
    for (const output of this.midiAccess.outputs.values()) {
      if (output.state === 'connected') { hasOutput = true; break; }
    }
    this.zone.run(() => this.connected.set(hasOutput));
  }

  private installKeepAlive(): void {
    this.clearKeepAlive();
    this.keepAliveTimer = setInterval(() => {
      if (!this.started || !this.midiAccess) return;
      this.zone.run(() => this.refreshOutputs());
      this.updateConnected();
    }, 5000);
  }

  private clearKeepAlive(): void {
    if (this.keepAliveTimer !== null) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }
}
