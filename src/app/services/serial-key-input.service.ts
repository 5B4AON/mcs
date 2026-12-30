/**
 * Morse Code Studio
 */

import { Injectable, NgZone, OnDestroy, computed, effect, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { SettingsService, InputPath } from './settings.service';
import { PaddleMode } from './settings-common';
import { SerialInputMapping, SerialInputPin } from '../components/settings-items/serial-input/serial-input-item.model';
import { MidiOutputService } from './midi-output.service';
import { MorseDecoderService } from './morse-decoder.service';
import { SerialKeyOutputService } from './serial-key-output.service';
import { timingsFromWpm } from '../morse-table';
import { PaddleContacts } from './paddle-contacts';
import { pickPaddleElement } from './paddle-pick';
import { msUntil, plannedElementStart } from './paddle-timing';

/**
 * USB Vendor/Product ID filters for common USB-to-serial adapter chips.
 * Same list as SerialKeyOutputService — used when serial input opens its own port.
 */
const SERIAL_FILTERS: SerialPortFilter[] = [
  { usbVendorId: 0x0403 },  // FTDI (FT232R, FT2232, FT231X, etc.)
  { usbVendorId: 0x1A86 },  // QinHeng / CH340, CH341
  { usbVendorId: 0x10C4 },  // Silicon Labs CP210x
  { usbVendorId: 0x067B },  // Prolific PL2303
  { usbVendorId: 0x2341 },  // Arduino
  { usbVendorId: 0x1B4F },  // SparkFun
  { usbVendorId: 0x239A },  // Adafruit
  { usbVendorId: 0x2E8A },  // Raspberry Pi (Pico)
];

/**
 * Per-signal debounce tracking. `confirmed` is the reported state and `changedAt` when it last changed.
 * `differing` says the raw reading has differed from `confirmed` on every poll since `differingSince`.
 */
interface DebounceEntry { confirmed: boolean; changedAt: number; differing: boolean; differingSince: number; }

/** Connection state for a single physical serial port */
interface PortConnectionState {
  port: SerialPort;
  owned: boolean;
  sharing: boolean;
  pollTimer: ReturnType<typeof setInterval> | null;
  /** True while a getSignals() request is waiting, so polls never overlap */
  reading: boolean;
  disconnectHandler: (() => void) | null;
  debounce: Record<SerialInputPin, DebounceEntry>;
  signals: Record<SerialInputPin, boolean>;
  pollInterval: number;
  debounceMs: number;
  lastError: string | null;
}

/** Per-mapping iambic keyer state (for paddle mappings) */
interface MappingKeyerState {
  straightKeyDown: boolean;
  leftPaddleDown: boolean;
  rightPaddleDown: boolean;
  ditMemory: boolean;
  dahMemory: boolean;
  keyerTimeout: ReturnType<typeof setTimeout> | null;
  /** Planned start (performance.now()) of the next element on the keyer's time grid; null while idle */
  nextStartAt: number | null;
  currentElement: 'dit' | 'dah' | null;
  lastElement: 'dit' | 'dah' | null;
  elementPlaying: boolean;
  keyerRunning: boolean;
  source: 'rx' | 'tx';
}

/** Create a fresh per-mapping keyer state */
function newKeyerState(): MappingKeyerState {
  return {
    straightKeyDown: false,
    leftPaddleDown: false,
    rightPaddleDown: false,
    ditMemory: false,
    dahMemory: false,
    keyerTimeout: null,
    nextStartAt: null,
    currentElement: null,
    lastElement: null,
    elementPlaying: false,
    keyerRunning: false,
    source: 'tx',
  };
}

/** Create a fresh debounce bank for all four input pins */
function newDebounceBank(): Record<SerialInputPin, DebounceEntry> {
  return {
    dsr: { confirmed: false, changedAt: -Infinity, differing: false, differingSince: 0 },
    cts: { confirmed: false, changedAt: -Infinity, differing: false, differingSince: 0 },
    dcd: { confirmed: false, changedAt: -Infinity, differing: false, differingSince: 0 },
    ri:  { confirmed: false, changedAt: -Infinity, differing: false, differingSince: 0 },
  };
}

/**
 * Serial Key Input Service — reads serial port input signals (DSR, CTS, DCD, RI)
 * and maps them to straight key and paddle inputs for the Morse decoder.
 *
 * Supports multiple simultaneous serial ports: each mapping in
 * `serialInputMappings` specifies its own `portIndex`, `pollInterval`,
 * and `debounceMs`. Ports are shared when multiple mappings reference
 * the same index — the tightest (fastest) polling interval wins.
 *
 * Port sharing with Serial Output: when a mapping's port index matches
 * the Serial Output port, this service piggybacks on that open port
 * instead of opening a second connection.
 *
 * Each paddle mapping has its own independent iambic keyer (same pattern
 * as MidiInputService) — no shared state with KeyerService.
 */
@Injectable({ providedIn: 'root' })
export class SerialKeyInputService implements OnDestroy {
  /** Available serial ports (previously granted by the user) */
  readonly ports = signal<SerialPort[]>([]);

  /** Per-port connection state (portIndex → state). Private mutable map, exposed as signal. */
  readonly portStates = signal<Map<number, PortConnectionState>>(new Map());

  /** Whether any serial input port is currently connected */
  readonly connected = computed(() => {
    const map = this.portStates();
    for (const ps of map.values()) {
      if (ps.port) return true;
    }
    return false;
  });

  /** Last error from any port (for diagnostics) */
  readonly lastError = signal<string | null>(null);

  /**
   * Emits straight key press/release events.
   * Used by AppComponent for sprite animation.
   */
  readonly straightKeyEvent$ = new Subject<{ down: boolean; mappingIndex: number }>();

  private readonly paddleContacts = new PaddleContacts();

  /** Emits every serial paddle contact that closes or opens (after the mapping's own reverse setting). */
  readonly paddleEvent$ = this.paddleContacts.event$;

  /** Polling interval limits in ms */
  static readonly MIN_POLL_INTERVAL = 5;
  static readonly MAX_POLL_INTERVAL = 50;

  /** Debounce limits in ms */
  static readonly MIN_DEBOUNCE = 2;
  static readonly MAX_DEBOUNCE = 10;
  /** A closed contact is reported closed at least this many debounce times (the shortest key-down it can report) */
  static readonly CLOSED_HOLD_FACTOR = 2;
  /** An open contact is reported open at least this many debounce times before it can close again (swallows rebounds) */
  static readonly OPEN_HOLD_FACTOR = 3;

  /** Per-mapping keyer state (mapping index → state) */
  private keyerStates = new Map<number, MappingKeyerState>();

  /** Bound handler for navigator.serial connect events */
  private readonly onSerialConnect = () => this.handleSerialConnect();

  /** Whether auto-reconnect is in progress */
  private reconnecting = false;

  constructor(
    private serialOutput: SerialKeyOutputService,
    private settings: SettingsService,
    private decoder: MorseDecoderService,
    private zone: NgZone,
    midiOutput: MidiOutputService,
  ) {
    // First subscriber: a passed-through paddle reaches the MIDI output before anything else reacts to it
    this.paddleEvent$.subscribe(event => midiOutput.paddleContact(event));

    // Listen for newly connected serial devices for auto-reconnect
    if ('serial' in navigator) {
      navigator.serial.addEventListener('connect', this.onSerialConnect);
    }

    // Reactively attach/detach when settings change
    effect(() => {
      const s = this.settings.settings();
      const enabled = s.serialInputEnabled;
      const mappings = s.serialInputMappings;
      // Watch the serial output's open ports for piggyback changes
      const outputPorts = this.serialOutput.openPorts();

      // Schedule the async reconnect outside the effect context
      // to avoid writing signals during synchronous effect execution
      queueMicrotask(() => {
        this.detachAll();
        if (enabled) {
          this.connectAllPorts(mappings);
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.detachAll();
    if ('serial' in navigator) {
      navigator.serial.removeEventListener('connect', this.onSerialConnect);
    }
  }

  /** Refresh the list of previously-granted serial ports */
  async refreshPorts(): Promise<void> {
    if (!('serial' in navigator)) {
      this.lastError.set('Web Serial API not supported in this browser.');
      return;
    }
    try {
      const ports = await navigator.serial.getPorts();
      this.ports.set(ports);
    } catch (e: any) {
      this.lastError.set(e.message ?? 'Failed to enumerate serial ports.');
    }
  }

  /** Prompt the user to grant access to a new serial port */
  async requestPort(): Promise<void> {
    if (!('serial' in navigator)) {
      this.lastError.set('Web Serial API not supported in this browser.');
      return;
    }
    try {
      await navigator.serial.requestPort({ filters: SERIAL_FILTERS });
      await this.refreshPorts();
      this.lastError.set(null);
    } catch (e: any) {
      if (e.name === 'NotFoundError') {
        try {
          await navigator.serial.requestPort();
          await this.refreshPorts();
          this.lastError.set(null);
        } catch (e2: any) {
          if (e2.name === 'NotFoundError') {
            this.lastError.set('No serial port selected.');
          } else {
            this.lastError.set(e2.message ?? 'Failed to request serial port.');
          }
        }
      } else {
        this.lastError.set(e.message ?? 'Failed to request serial port.');
      }
    }
  }

  /** Open a specific port by index (for manual connect from card) */
  async openPort(portIndex: number): Promise<void> {
    const existing = this.portStates().get(portIndex);
    if (existing?.port) return; // already connected
    await this.connectPort(portIndex, 10, 5);
  }

  /** Close a specific port by index */
  closePort(portIndex: number): void {
    const map = new Map(this.portStates());
    const ps = map.get(portIndex);
    if (ps) {
      this.teardownPort(ps);
      map.delete(portIndex);
      this.portStates.set(map);
    }
  }

  /** Close all serial input connections */
  closeAll(): void {
    this.detachAll();
  }

  /** Get a human-readable label for a serial port */
  portLabel(port: SerialPort): string {
    const info = port.getInfo();
    if (info.usbVendorId !== undefined) {
      return `USB Serial (VID:${info.usbVendorId.toString(16).padStart(4, '0')} PID:${info.usbProductId?.toString(16).padStart(4, '0') ?? '????'})`;
    }
    return 'Serial Port';
  }

  /** Check if a specific port is connected */
  isPortConnected(portIndex: number): boolean {
    return this.portStates().get(portIndex)?.port != null;
  }

  /** Get current signal values for a specific port */
  getPortSignals(portIndex: number): Record<SerialInputPin, boolean> | null {
    const ps = this.portStates().get(portIndex);
    return ps ? { ...ps.signals } : null;
  }

  /** Whether a specific port is piggybacking on serial output */
  isPortSharing(portIndex: number): boolean {
    return this.portStates().get(portIndex)?.sharing ?? false;
  }

  /**
   * Calculate approximate max WPM for a specific mapping.
   * Nyquist on polling: dit ≥ 2 × pollInterval → WPM ≤ 600 / pollInterval.
   * Debounce: a dit and the gap after it must each outlast the holds (2 × and 3 × debounceMs), so the
   * dit of a WPM is 1200 / WPM ms ≥ 3 × debounceMs → WPM ≤ 400 / debounceMs.
   */
  maxWpmForMapping(mapping: SerialInputMapping): number {
    const fromPoll = 600 / mapping.pollInterval;
    const fromDebounce = 400 / mapping.debounceMs;
    return Math.floor(Math.min(fromPoll, fromDebounce));
  }

  // ---- Private: port connection ----

  /**
   * Connect all ports needed by the current set of enabled mappings.
   * Groups mappings by portIndex and opens each unique port once,
   * using the tightest (fastest) polling interval across all mappings
   * that share the same port.
   */
  private async connectAllPorts(mappings: SerialInputMapping[]): Promise<void> {
    // Collect unique port indices and their fastest poll/debounce
    const portParams = new Map<number, { pollInterval: number; debounceMs: number }>();
    for (const m of mappings) {
      if (!m.enabled || m.portIndex < 0) continue;
      const existing = portParams.get(m.portIndex);
      if (existing) {
        existing.pollInterval = Math.min(existing.pollInterval, m.pollInterval);
        existing.debounceMs = Math.min(existing.debounceMs, m.debounceMs);
      } else {
        portParams.set(m.portIndex, { pollInterval: m.pollInterval, debounceMs: m.debounceMs });
      }
    }

    for (const [portIndex, params] of portParams) {
      await this.connectPort(portIndex, params.pollInterval, params.debounceMs);
    }
  }

  /**
   * Connect to the serial port at the given index.
   * If the serial output is already using the same port, piggyback on it.
   */
  private async connectPort(portIndex: number, pollInterval: number, debounceMs: number): Promise<void> {
    if (portIndex < 0) return;

    const s = this.settings.settings();
    const outputPort = this.serialOutput.getOpenPort(portIndex);

    const ps: PortConnectionState = {
      port: null!,
      owned: false,
      sharing: false,
      pollTimer: null,
      reading: false,
      disconnectHandler: null,
      debounce: newDebounceBank(),
      signals: { dsr: false, cts: false, dcd: false, ri: false },
      pollInterval,
      debounceMs,
      lastError: null,
    };

    if (outputPort) {
      // Piggyback on the serial output's open port
      ps.port = outputPort;
      ps.owned = false;
      ps.sharing = true;
      this.setPortState(portIndex, ps);
      this.lastError.set(null);
      this.startPolling(portIndex, ps);
      return;
    }

    // If serial output is enabled on the same port but hasn't connected yet, defer
    const outputUsesThisPort = s.serialEnabled &&
      s.serialOutputMappings.some(m => m.enabled && m.portIndex === portIndex);
    if (outputUsesThisPort && !outputPort) {
      return;
    }

    // Open the port independently
    await this.refreshPorts();
    const ports = this.ports();
    if (portIndex >= ports.length) return;

    const port = ports[portIndex];
    try {
      await port.open({ baudRate: 9600 });

      await port.setSignals({
        dataTerminalReady: true,
        requestToSend: true,
      });

      ps.port = port;
      ps.owned = true;
      ps.sharing = false;

      // Listen for physical disconnection
      ps.disconnectHandler = () => {
        this.zone.run(() => {
          this.closePort(portIndex);
          this.refreshPorts();
        });
      };
      port.addEventListener('disconnect', ps.disconnectHandler);

      this.setPortState(portIndex, ps);
      this.lastError.set(null);
      this.startPolling(portIndex, ps);
    } catch (e: any) {
      if (e.message?.includes('already open')) {
        // Port is already open — typically because a previous close()
        // hasn't settled yet, or serial output opened it in the interim.
        // Silently adopt the open port instead of reporting an error.
        const outputPortRetry = this.serialOutput.getOpenPort(portIndex);
        if (outputPortRetry) {
          ps.port = outputPortRetry;
          ps.owned = false;
          ps.sharing = true;
        } else {
          ps.port = port;
          ps.owned = true;
          ps.sharing = false;
          ps.disconnectHandler = () => {
            this.zone.run(() => {
              this.closePort(portIndex);
              this.refreshPorts();
            });
          };
          port.addEventListener('disconnect', ps.disconnectHandler);
        }
        this.setPortState(portIndex, ps);
        this.lastError.set(null);
        this.startPolling(portIndex, ps);
        return;
      }
      this.lastError.set(e.message ?? 'Failed to open serial port.');
    }
  }

  /** Update the portStates signal immutably */
  private setPortState(portIndex: number, ps: PortConnectionState): void {
    const map = new Map(this.portStates());
    map.set(portIndex, ps);
    this.portStates.set(map);
  }

  /**
   * Read all input signals from a port, apply per-signal debounce,
   * and route debounced state changes to the keyer for each mapping.
   *
   * Runs outside Angular's zone; only a real change (or an error) enters it,
   * so polling every few milliseconds causes no change detection.
   *
   * Debounce (`debounceMs` = D): a change is reported only once the signal has read the new
   * state on every poll for D ms, and only after the old state was held long enough: a closed
   * contact for at least `CLOSED_HOLD_FACTOR` × D, an open one for at least `OPEN_HOLD_FACTOR` × D
   * before it can close again. Glitches and the rebound after a release are therefore never
   * reported (a paddle turns even a brief press into a whole extra dit or dah). Press and release
   * wait equally, so the length of what is keyed is unchanged and only delayed by about D.
   * See also the Arduino sketches, which use the same rule. Do not go back to accepting the first
   * edge at once with a lockout after it: that reports every glitch and late rebound as a press.
   */
  private readSignals(portIndex: number, ps: PortConnectionState): void {
    if (ps.reading) return;
    ps.reading = true;
    ps.port.getSignals().then(signals => {
      ps.reading = false;
      const now = performance.now();

      const raw = {
        dsr: signals.dataSetReady,
        cts: signals.clearToSend,
        dcd: signals.dataCarrierDetect,
        ri:  signals.ringIndicator,
      };

      const changes: { name: SerialInputPin; value: boolean; old: boolean }[] = [];
      for (const name of ['dsr', 'cts', 'dcd', 'ri'] as const) {
        const d = ps.debounce[name];
        if (raw[name] === d.confirmed) {
          d.differing = false;  // a glitch that settled back: nothing to report
          continue;
        }
        if (!d.differing) {
          d.differing = true;
          d.differingSince = now;
        }
        const hold = ps.debounceMs * (raw[name] ? SerialKeyInputService.OPEN_HOLD_FACTOR : SerialKeyInputService.CLOSED_HOLD_FACTOR);
        if ((now - d.differingSince) >= ps.debounceMs && (now - d.changedAt) >= hold) {
          changes.push({ name, value: raw[name], old: d.confirmed });
          d.confirmed = raw[name];
          d.changedAt = now;
          d.differing = false;
          ps.signals[name] = d.confirmed;
        }
      }

      if (changes.length > 0 || ps.lastError !== null) {
        this.zone.run(() => {
          ps.lastError = null;
          for (const c of changes) {
            // Route state change to all mappings on this port
            this.onPinChanged(portIndex, c.name, c.value, c.old);
          }
          // Trigger signal update for UI reactivity
          this.portStates.set(new Map(this.portStates()));
        });
      }
    }).catch((e: any) => {
      ps.reading = false;
      const message = e.message ?? 'getSignals() failed';
      if (ps.lastError === message) return;
      this.zone.run(() => {
        ps.lastError = message;
        this.lastError.set(message);
      });
    });
  }

  /**
   * Handle a debounced pin state change on a specific port.
   * Routes to all enabled mappings on this port.
   */
  private onPinChanged(portIndex: number, pin: SerialInputPin, value: boolean, oldValue: boolean): void {
    const s = this.settings.settings();
    if (!s.serialInputEnabled) return;

    // ======================================================================\n    // Blanket isSending() suppression prevents cross-talk: serial output\n    // and serial input may share the SAME PHYSICAL PORT and adapter.\n    //\n    // The check is applied per-mapping: input mappings that are\n    // explicitly configured as relay sources (referenced by at least one\n    // output mapping's relayInputIndices) bypass the isSending gate.\n    // ======================================================================

    s.serialInputMappings.forEach((m, idx) => {
      if (!m.enabled || m.portIndex !== portIndex) return;
      this.routePinToMapping(m, idx, pin, value, oldValue);
    });
  }

  /** Route a pin change to a specific mapping */
  private routePinToMapping(
    m: SerialInputMapping, mappingIndex: number,
    pin: SerialInputPin, value: boolean, oldValue: boolean,
  ): void {
    // Per-mapping isSending check: block physical bus echoes unless
    // this input mapping is a relay source for at least one output mapping.
    const sending = this.serialOutput.isSending();
    const isRelaySrc = sending
      ? this.settings.settings().serialOutputMappings.some(
          om => om.enabled && om.relayInputIndices?.includes(mappingIndex),
        )
      : false;

    if (m.mode === 'straightKey') {
      if (pin === m.pin) {
        const effective = m.invert ? !value : value;
        const wasEffective = m.invert ? !oldValue : oldValue;
        if (effective !== wasEffective) {
          if (effective && sending && !isRelaySrc) return;
          this.handleStraightKey(mappingIndex, effective, m.source);
        }
      }
    } else {
      // Paddle mode
      const reverse = m.reversePaddles;
      if (pin === m.pin) {
        const effective = m.invert ? !value : value;
        const wasEffective = m.invert ? !oldValue : oldValue;
        if (effective !== wasEffective) {
          if (effective && sending && !isRelaySrc) return;
          if (reverse) {
            this.dahPaddleInput(mappingIndex, effective, m.source, m.paddleMode);
          } else {
            this.ditPaddleInput(mappingIndex, effective, m.source, m.paddleMode);
          }
        }
      }
      if (pin === m.dahPin) {
        const effective = m.invert ? !value : value;
        const wasEffective = m.invert ? !oldValue : oldValue;
        if (effective !== wasEffective) {
          if (effective && sending && !isRelaySrc) return;
          if (reverse) {
            this.ditPaddleInput(mappingIndex, effective, m.source, m.paddleMode);
          } else {
            this.dahPaddleInput(mappingIndex, effective, m.source, m.paddleMode);
          }
        }
      }
    }
  }

  /** Handle straight key press/release for a specific mapping */
  private handleStraightKey(mappingIndex: number, down: boolean, source: 'rx' | 'tx'): void {
    const ks = this.getKeyerState(mappingIndex);
    const m = this.settings.settings().serialInputMappings[mappingIndex];
    const inputPath: InputPath = `serialStraightKey:${mappingIndex}`;
    const opts = { fromSerial: true, name: m?.name, color: m?.color };
    if (down && !ks.straightKeyDown) {
      ks.straightKeyDown = true;
      this.straightKeyEvent$.next({ down: true, mappingIndex });
      this.decoder.onKeyDown(inputPath, source, opts);
    } else if (!down && ks.straightKeyDown) {
      ks.straightKeyDown = false;
      this.straightKeyEvent$.next({ down: false, mappingIndex });
      this.decoder.onKeyUp(inputPath, source, opts);
    }
  }

  /** Start polling a port at the given interval */
  private startPolling(portIndex: number, ps: PortConnectionState): void {
    if (ps.pollTimer) return;
    const clamped = Math.max(SerialKeyInputService.MIN_POLL_INTERVAL,
      Math.min(SerialKeyInputService.MAX_POLL_INTERVAL, ps.pollInterval));
    this.readSignals(portIndex, ps);
    this.zone.runOutsideAngular(() => {
      ps.pollTimer = setInterval(() => {
        if (ps.port) {
          this.readSignals(portIndex, ps);
        } else {
          this.stopPolling(ps);
        }
      }, clamped);
    });
  }

  /** Stop polling a specific port */
  private stopPolling(ps: PortConnectionState): void {
    if (ps.pollTimer) {
      clearInterval(ps.pollTimer);
      ps.pollTimer = null;
    }
  }

  /** Tear down a single port connection */
  private teardownPort(ps: PortConnectionState): void {
    this.stopPolling(ps);
    if (ps.port && ps.disconnectHandler) {
      ps.port.removeEventListener('disconnect', ps.disconnectHandler);
      ps.disconnectHandler = null;
    }
    if (ps.port && ps.owned) {
      ps.port.close().catch(() => {});
    }
  }

  /** Detach all ports and release all keyer state */
  private detachAll(): void {
    const map = this.portStates();
    for (const ps of map.values()) {
      this.teardownPort(ps);
    }
    this.portStates.set(new Map());

    // Release any active keying across all mappings
    for (const [idx, ks] of this.keyerStates) {
      if (ks.straightKeyDown) {
        ks.straightKeyDown = false;
        this.straightKeyEvent$.next({ down: false, mappingIndex: idx });
        const m = this.settings.settings().serialInputMappings[idx];
        if (m) {
          this.decoder.onKeyUp(`serialStraightKey:${idx}`, m.source, {
            fromSerial: true, name: m.name, color: m.color,
          });
        }
      }
      this.stopMappingKeyer(idx);
    }
    this.paddleContacts.releaseAll();
    this.keyerStates.clear();
    this.lastError.set(null);
  }

  /**
   * Handle a serial device being physically connected.
   * Attempt to re-open configured ports after a settling delay.
   */
  private handleSerialConnect(): void {
    if (!this.settings.settings().serialInputEnabled) return;
    if (this.reconnecting) return;
    this.reconnecting = true;
    setTimeout(async () => {
      try {
        await this.refreshPorts();
        const s = this.settings.settings();
        if (!s.serialInputEnabled) return;
        await this.connectAllPorts(s.serialInputMappings);
      } finally {
        this.reconnecting = false;
      }
    }, 1000);
  }

  // ---- Per-mapping independent paddle keyer ----

  private getKeyerState(mappingIndex: number): MappingKeyerState {
    let ks = this.keyerStates.get(mappingIndex);
    if (!ks) {
      ks = newKeyerState();
      this.keyerStates.set(mappingIndex, ks);
    }
    return ks;
  }

  private ditPaddleInput(mappingIndex: number, down: boolean, source: 'rx' | 'tx', paddleMode: PaddleMode): void {
    const ks = this.getKeyerState(mappingIndex);
    ks.source = source;
    if (down && !ks.leftPaddleDown) {
      ks.leftPaddleDown = true;
      ks.ditMemory = true;
      this.paddleContacts.set(`serialPaddle:${mappingIndex}`, 'dit', true, source);
      this.startMappingKeyer(mappingIndex, paddleMode);
    } else if (!down) {
      ks.leftPaddleDown = false;
      this.paddleContacts.set(`serialPaddle:${mappingIndex}`, 'dit', false);
      this.checkStopMappingKeyer(mappingIndex);
    }
  }

  private dahPaddleInput(mappingIndex: number, down: boolean, source: 'rx' | 'tx', paddleMode: PaddleMode): void {
    const ks = this.getKeyerState(mappingIndex);
    ks.source = source;
    if (down && !ks.rightPaddleDown) {
      ks.rightPaddleDown = true;
      ks.dahMemory = true;
      this.paddleContacts.set(`serialPaddle:${mappingIndex}`, 'dah', true, source);
      this.startMappingKeyer(mappingIndex, paddleMode);
    } else if (!down) {
      ks.rightPaddleDown = false;
      this.paddleContacts.set(`serialPaddle:${mappingIndex}`, 'dah', false);
      this.checkStopMappingKeyer(mappingIndex);
    }
  }

  private startMappingKeyer(mappingIndex: number, paddleMode: PaddleMode): void {
    const ks = this.getKeyerState(mappingIndex);
    if (ks.keyerRunning) return;
    ks.keyerRunning = true;
    this.runMappingKeyerLoop(mappingIndex, paddleMode);
  }

  private stopMappingKeyer(mappingIndex: number): void {
    const ks = this.keyerStates.get(mappingIndex);
    if (!ks) return;
    ks.keyerRunning = false;
    ks.nextStartAt = null;
    if (ks.keyerTimeout) {
      clearTimeout(ks.keyerTimeout);
      ks.keyerTimeout = null;
    }
    if (ks.elementPlaying) {
      ks.elementPlaying = false;
      const inputPath: InputPath = `serialPaddle:${mappingIndex}`;
      const m = this.settings.settings().serialInputMappings[mappingIndex];
      this.zone.run(() => {
        this.decoder.onKeyUp(inputPath, ks.source, {
          perfectTiming: true, fromSerial: true, name: m?.name, color: m?.color,
        });
      });
    }
    ks.currentElement = null;
    ks.lastElement = null;
    ks.ditMemory = false;
    ks.dahMemory = false;
  }

  private checkStopMappingKeyer(mappingIndex: number): void {
    const ks = this.keyerStates.get(mappingIndex);
    if (!ks) return;
    if (!ks.leftPaddleDown && !ks.rightPaddleDown &&
        !ks.ditMemory && !ks.dahMemory && !ks.elementPlaying) {
      this.stopMappingKeyer(mappingIndex);
    }
  }

  private runMappingKeyerLoop(mappingIndex: number, paddleMode: PaddleMode): void {
    const ks = this.keyerStates.get(mappingIndex);
    if (!ks || !ks.keyerRunning) return;
    const timings = timingsFromWpm(this.settings.settings().keyerWpm);
    const nextElement = this.pickNextElement(ks, paddleMode);
    if (!nextElement) {
      this.stopMappingKeyer(mappingIndex);
      return;
    }
    ks.currentElement = nextElement;
    const duration = nextElement === 'dit' ? timings.dit : timings.dah;
    const inputPath: InputPath = `serialPaddle:${mappingIndex}`;
    // The element is meant to start now (first of a run) or at its planned time on the grid
    const startAt = plannedElementStart(ks.nextStartAt, performance.now(), timings.dit);
    const keyUpAt = startAt + duration;
    const nextAt = keyUpAt + timings.intraChar;

    const m = this.settings.settings().serialInputMappings[mappingIndex];
    ks.elementPlaying = true;
    this.zone.run(() => {
      this.decoder.onKeyDown(inputPath, ks.source, {
        perfectTiming: true, fromSerial: true, name: m?.name, color: m?.color,
      });
    });

    // Aim each timer at its absolute time (see paddle-timing.ts), worked out after the key edge above has run, so
    // the change detection in it is not added to the element. Scheduled outside Angular's zone to avoid
    // triggering change detection on every setTimeout callback.
    this.zone.runOutsideAngular(() => {
      ks.keyerTimeout = setTimeout(() => {
        ks.elementPlaying = false;
        this.zone.run(() => {
          this.decoder.onKeyUp(inputPath, ks.source, {
            perfectTiming: true, fromSerial: true, name: m?.name, color: m?.color,
          });
        });
        ks.lastElement = ks.currentElement;
        ks.currentElement = null;
        ks.nextStartAt = nextAt;

        // Inter-element space (1 dit)
        ks.keyerTimeout = setTimeout(() => {
          if (ks.keyerRunning) {
            if (ks.leftPaddleDown || ks.rightPaddleDown ||
                ks.ditMemory || ks.dahMemory) {
              this.runMappingKeyerLoop(mappingIndex, paddleMode);
            } else {
              this.stopMappingKeyer(mappingIndex);
            }
          }
        }, msUntil(nextAt));
      }, msUntil(keyUpAt));
    });
  }

  /** Pick the next element to play based on the current paddle mode */
  private pickNextElement(ks: MappingKeyerState, mode: PaddleMode): 'dit' | 'dah' | null {
    const picked = pickPaddleElement(mode, {
      hasDit: ks.leftPaddleDown || ks.ditMemory,
      hasDah: ks.rightPaddleDown || ks.dahMemory,
      lastElement: ks.lastElement,
    });

    if (picked === 'dit') ks.ditMemory = false;
    else if (picked === 'dah') ks.dahMemory = false;
    return picked;
  }
}
