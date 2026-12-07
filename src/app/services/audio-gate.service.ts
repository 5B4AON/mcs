/**
 * Morse Code Studio
 */

import { Injectable, inject, signal } from '@angular/core';
import { AudioOutputService } from './audio-output.service';
import { ModalBackService } from './modal-back.service';
import { SettingsService } from './settings.service';
import { cameraDecoderOn, cwDecoderOn } from './cw-decoder-state';
import { sidetonePlaysEncoder } from './replay-units';

/** The `localStorage` flag set while the user has turned audio off with the speaker button; sound never starts by itself then. */
export const AUDIO_USER_OFF_KEY = 'morseAudioUserOff';

/** What the app shell offers the gate: its audio state and its own start routine (the state stays in `AppComponent`). */
export interface AudioGateHost {
  running(): boolean;
  starting(): boolean;
  start(): Promise<void>;
  failure(): string | null;
}

export type AudioGateState = 'idle' | 'waiting' | 'tap' | 'failed';

/** After this long without sound the popup asks for a tap (browsers resume audio only inside a gesture) */
const TAP_AFTER_MS = 4000;
const POLL_MS = 100;

/**
 * Audio Gate Service — makes sound start by itself on a first action.
 *
 * Typing with Enter, the Send button, Live typing, Start in a practice and Replay call `ensureSound()`
 * (the Start Countdown service, the one funnel of the starts, does it for them). When audio is stopped
 * the gate starts it, shows the wait popup until sound is audible and then lets the action go on. It
 * stays out of the way, and the action runs as before, when the Audio Decoder or Video Decoder is on,
 * an external output (serial, MIDI, WinKeyer, relay) is switched on, the sidetone would not play the
 * encoder, or the user turned audio off with the speaker button.
 */
@Injectable({ providedIn: 'root' })
export class AudioGateService {
  private readonly settings = inject(SettingsService);
  private readonly output = inject(AudioOutputService);
  private readonly modalBack = inject(ModalBackService);

  /** What the wait popup shows; `idle` = no popup */
  readonly state = signal<AudioGateState>('idle');
  /** The reason shown in the `failed` state */
  readonly message = signal('');

  private host: AudioGateHost | null = null;
  private pending: Promise<boolean> | null = null;
  private finish: ((ok: boolean) => void) | null = null;
  private releaseBack: (() => void) | null = null;
  private runId = 0;
  private waitSince = 0;

  /** The app shell registers itself once */
  register(host: AudioGateHost): void {
    this.host = host;
  }

  /** The user turned audio off with the speaker button (remembered on this device). */
  get userTurnedOff(): boolean {
    try {
      return localStorage.getItem(AUDIO_USER_OFF_KEY) === '1';
    } catch {
      return false;
    }
  }

  setUserTurnedOff(off: boolean): void {
    try {
      if (off) localStorage.setItem(AUDIO_USER_OFF_KEY, '1');
      else localStorage.removeItem(AUDIO_USER_OFF_KEY);
    } catch { /* storage unavailable */ }
  }

  /**
   * True when sound is not audible yet and the gate would bring it up (never when one of the exceptions applies).
   * `source` is the direction of a keyed input; the sidetone must play it (default: the encoder's source).
   */
  needsWake(source?: 'rx' | 'tx'): boolean {
    if (this.pending) return true;
    const host = this.host;
    if (!host || typeof AudioContext === 'undefined') return false;
    if (host.running() && this.output.soundReady()) return false;
    return this.mayStartSound(source);
  }

  /**
   * Resolves true when the action may go on (sound is audible, or the gate does not apply), false when
   * the wait was cancelled or sound could not start; the caller then leaves everything as it was.
   */
  ensureSound(): Promise<boolean> {
    if (this.pending) return this.pending;
    if (!this.needsWake()) return Promise.resolve(true);
    const run = ++this.runId;
    this.pending = new Promise<boolean>(resolve => { this.finish = resolve; });
    const result = this.pending;
    this.waitSince = Date.now();
    this.message.set('');
    this.state.set('waiting');
    this.releaseBack = this.modalBack.open(() => this.settle(false));
    void this.drive(run);
    return result;
  }

  /** The popup's Cancel (also Escape and the browser Back button) */
  cancel(): void {
    this.settle(false);
  }

  /** The popup's tap button: a user gesture, so the browser lets the paused sound resume. */
  tap(): void {
    this.waitSince = Date.now();
    this.state.set('waiting');
    void this.output.resumeFromGesture();
  }

  private mayStartSound(source?: 'rx' | 'tx'): boolean {
    if (this.userTurnedOff) return false;
    const s = this.settings.settings();
    if (cwDecoderOn(s) || cameraDecoderOn(s)) return false;
    if (s.serialEnabled || s.midiOutputEnabled || s.winkeyerEnabled || s.rtdbOutputEnabled) return false;
    return sidetonePlaysEncoder(source ? { ...s, encoderSource: source } : s);
  }

  private async drive(run: number): Promise<void> {
    const host = this.host;
    if (!host) return this.settle(true);
    try {
      if (host.running()) void this.output.resumeFromGesture();
      else if (!host.starting()) await host.start();
      while (run === this.runId && this.pending) {
        if (host.running() && this.output.soundReady()) return this.settle(true);
        if (!host.running() && !host.starting()) {
          this.message.set(host.failure() ?? 'The sound could not be started.');
          this.state.set('failed');
          return;
        }
        if (this.state() === 'waiting' && (this.output.stalled() || Date.now() - this.waitSince > TAP_AFTER_MS)) {
          this.state.set('tap');
        }
        await new Promise(resolve => setTimeout(resolve, POLL_MS));
      }
    } catch {
      if (run !== this.runId || !this.pending) return;
      this.message.set(host.failure() ?? 'The sound could not be started.');
      this.state.set('failed');
    }
  }

  private settle(ok: boolean): void {
    const finish = this.finish;
    if (!this.pending) return;
    this.runId++;
    this.pending = null;
    this.finish = null;
    this.releaseBack?.();
    this.releaseBack = null;
    this.state.set('idle');
    finish?.(ok);
  }
}
