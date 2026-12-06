/**
 * Morse Code Studio
 */

import { Injectable, computed, effect, signal, untracked } from '@angular/core';
import { CameraService } from './camera.service';
import { FlashlightMethod } from '../components/settings-items/flashlight/flashlight-item.model';
import { SettingsService } from './settings.service';

/** State of the rear flashlight (torch) route */
export type TorchState = 'off' | 'starting' | 'ready' | 'unsupported' | 'permission' | 'error';

/**
 * Flashlight Output Service — light feedback when keying (TX or RX), the visual twin of the sidetone and
 * the vibration: the light is on while the key is down.
 *
 * Two methods, never both at once (`flashlightMethod`):
 *  - `torch`: the phone's rear flashlight, switched through the camera track's `torch` constraint
 *    (`CameraService` holds the camera open while the output is on, so the LED reacts without start-up
 *    delay). `applyConstraints()` goes through the camera hardware layer, so a very short dot can stretch or
 *    drop on some phones; the calls are sent at once and in order, so a short gap between dots is not swallowed.
 *  - `screen`: the whole screen turns white (`FlashlightScreenComponent` draws it from `screenOn`). Works on
 *    every device with a screen; a full-screen view with its default black background gives the strongest
 *    flash.
 *
 * Keyed and received signals reach it from `MorseDecoderService` (`keyDown`/`keyUp`, as the vibration). Played
 * characters are placed by `MorseEncoderService` together with their tones (`scheduleFlashAt()` at the time
 * the sound is heard, so the light follows the sidetone on the audio clock; `cancelPattern()` drops them).
 * It never drives a radio, so it also works in local-only practice.
 */
@Injectable({ providedIn: 'root' })
export class FlashlightOutputService {
  private static readonly OWNER = 'flashlight';
  private static readonly TEST_OWNER = 'flashlight-test';
  /** The whole-screen flash is switched this long before its sound: the screen shows it a frame or two after it is drawn */
  private static readonly SCREEN_LEAD_MS = 25;

  /** The screen method is lit right now (the overlay shows white) */
  readonly screenOn = signal(false);

  /** Where the rear flashlight route stands */
  readonly torchState = signal<TorchState>('off');

  /** The light is on right now, by either method (the Video Decoder ignores its own flash while this holds) */
  readonly lit = signal(false);

  /** When the light last went out (performance.now); Infinity while it is on */
  private litEnd = 0;

  /** A key or character is being shown (including a short time after it) */
  private active = false;
  private safetyTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly edgeTimers: Record<'rx' | 'tx', Set<ReturnType<typeof setTimeout>>> = { rx: new Set(), tx: new Set() };
  private testing = false;

  /** The state last sent to the camera */
  private torchApplied = false;

  constructor(private settings: SettingsService, private camera: CameraService) {
    // Only the two routes are watched, so an unrelated settings change never retries a failed camera start
    const wantTorch = computed(() => {
      const s = this.settings.settings();
      return s.flashlightEnabled && s.flashlightMethod === 'torch';
    });
    const wantScreen = computed(() => {
      const s = this.settings.settings();
      return s.flashlightEnabled && s.flashlightMethod === 'screen';
    });
    effect(() => {
      const torch = wantTorch();
      const screen = wantScreen();
      untracked(() => {
        if (torch) void this.startTorch(false); else this.stopTorch();
        if (!screen && !this.testing) this.screenOn.set(false);
      });
    });
  }

  /** Whether this browser can open a camera, which the rear flashlight needs */
  get torchPossible(): boolean {
    return this.camera.supported;
  }

  /**
   * Open the camera for the flashlight. A start without a user action (page load, setting restored)
   * only goes ahead when the camera permission was already granted, so no prompt comes out of nowhere.
   */
  async startTorch(userAction: boolean): Promise<void> {
    if (this.torchState() === 'starting' || this.torchState() === 'ready') return;
    if (!this.camera.supported) { this.torchState.set('unsupported'); return; }
    if (!userAction && !(await this.camera.permissionGranted())) {
      this.torchState.set('permission');
      return;
    }
    this.torchState.set('starting');
    const track = await this.camera.acquire(FlashlightOutputService.OWNER);
    if (!this.torchWantedBySettings()) {
      if (track) this.camera.release(FlashlightOutputService.OWNER);
      this.torchState.set('off');
      return;
    }
    if (!track) {
      this.torchState.set(this.camera.error() === 'denied' ? 'permission' : 'error');
      return;
    }
    if (!(await this.camera.ensureTorch())) {
      this.camera.release(FlashlightOutputService.OWNER);
      this.torchState.set('unsupported');
      return;
    }
    this.torchApplied = false;
    this.torchState.set('ready');
  }

  /** Switch the flashlight off and give the camera back */
  stopTorch(): void {
    if (this.torchState() === 'off') return;
    this.cancelTimers();
    this.active = false;
    this.lit.set(false);
    void this.sendTorch(false).finally(() => this.camera.release(FlashlightOutputService.OWNER));
    this.torchState.set('off');
  }

  /** Key down — light up if enabled and the forward mode matches */
  keyDown(source: 'rx' | 'tx' = 'tx'): void {
    if (!this.shouldShow(source) || this.active) return;
    this.active = true;
    this.setLight(true);
    // Safety: auto-stop after 10 s in case keyUp() is never called
    this.safetyTimeout = setTimeout(() => this.keyUp(), 10_000);
  }

  /** Key up — light off */
  keyUp(): void {
    if (!this.active) return;
    if (this.safetyTimeout) {
      clearTimeout(this.safetyTimeout);
      this.safetyTimeout = null;
    }
    this.active = false;
    this.setLight(false);
  }

  /**
   * Place one flash (one dit or dah of a played character) at the page-clock time `heardAtMs` at which its
   * sound is heard (`AudioOutputService.heardPerfTimeOf()` of the audio-clock time the tone is placed at).
   * Each edge has its own timer aimed at its own absolute time, set when the character is placed and not
   * when it starts, so a late timer cannot push the later edges. The light is switched a little early to
   * make up for what lies between the call and the light: a frame or two of drawing for the screen, the
   * camera's delay (`flashlightLeadMs`) for the rear flashlight.
   */
  scheduleFlashAt(heardAtMs: number, durationMs: number, source: 'rx' | 'tx' = 'tx'): void {
    if (!this.shouldShow(source)) return;
    const s = this.settings.settings();
    const lead = s.flashlightMethod === 'torch' ? s.flashlightLeadMs : FlashlightOutputService.SCREEN_LEAD_MS;
    this.edgeTimer(source, heardAtMs - lead, () => this.setLight(true));
    this.edgeTimer(source, heardAtMs + durationMs - lead, () => this.setLight(false));
  }

  /** Drop the flashes placed for `source` that have not happened yet and put the light out (a stopped or aborted playback) */
  cancelPattern(source: 'rx' | 'tx' = 'tx'): void {
    const timers = this.edgeTimers[source];
    if (timers.size === 0) return;
    for (const id of timers) clearTimeout(id);
    timers.clear();
    this.setLight(false);
  }

  /** Force-stop any light (e.g. on component destroy) */
  stop(): void {
    this.active = false;
    if (this.safetyTimeout) { clearTimeout(this.safetyTimeout); this.safetyTimeout = null; }
    this.cancelTimers();
    this.setLight(false);
  }

  /**
   * Flash three times with `method`, so the user can see that it works (Settings "Test flashlight").
   * Call it from a click: the rear flashlight may need to ask for the camera. Resolves with a message when it
   * could not flash, otherwise null.
   */
  async test(method: FlashlightMethod): Promise<string | null> {
    if (this.testing) return null;
    this.testing = true;
    let borrowed = false;
    try {
      if (method === 'torch') {
        if (this.torchState() !== 'ready') {
          const track = await this.camera.acquire(FlashlightOutputService.TEST_OWNER);
          borrowed = !!track;
          if (!track) return this.cameraMessage();
          if (!(await this.camera.ensureTorch())) return `This phone does not let the browser switch the flashlight. Use the whole-screen flash instead. (${this.camera.diagnostic})`;
        }
      }
      for (let i = 0; i < 3; i++) {
        this.apply(method, true);
        await new Promise(r => setTimeout(r, 250));
        this.apply(method, false);
        await new Promise(r => setTimeout(r, 250));
      }
      return null;
    } finally {
      this.apply(method, false);
      if (borrowed) this.camera.release(FlashlightOutputService.TEST_OWNER);
      this.testing = false;
    }
  }

  /**
   * The rear flashlight is on, or was a moment ago (`withinMs`): the Video Decoder then holds its last picture
   * value, so it does not decode the app's own flash.
   */
  recentlyLit(withinMs: number): boolean {
    const s = this.settings.settings();
    if (!s.flashlightEnabled || s.flashlightMethod !== 'torch') return false;
    return this.litEnd === Infinity || performance.now() - this.litEnd < withinMs;
  }

  /** What the last torch check saw on the camera (shown when the flashlight is reported as unsupported) */
  get diagnostic(): string {
    return this.camera.diagnostic;
  }

  /** What to tell the user when the camera could not be opened */
  cameraMessage(): string {
    switch (this.camera.error()) {
      case 'denied': return 'Camera access was refused. Allow the camera for this site in the browser, then try again.';
      case 'busy': return 'The camera is in use by another app.';
      case 'unsupported': return 'This browser cannot open the camera.';
      default: return 'The camera could not be opened.';
    }
  }

  private torchWantedBySettings(): boolean {
    const s = this.settings.settings();
    return s.flashlightEnabled && s.flashlightMethod === 'torch';
  }

  private shouldShow(source: 'rx' | 'tx'): boolean {
    const s = this.settings.settings();
    if (!s.flashlightEnabled || this.testing) return false;
    if (s.flashlightForward !== 'both' && s.flashlightForward !== source) return false;
    return s.flashlightMethod === 'screen' || this.torchState() === 'ready';
  }

  private setLight(on: boolean): void {
    this.apply(this.settings.settings().flashlightMethod, on);
  }

  private apply(method: FlashlightMethod, on: boolean): void {
    this.lit.set(on);
    this.litEnd = on ? Infinity : performance.now();
    if (method === 'screen') {
      this.screenOn.set(on);
      return;
    }
    void this.sendTorch(on);
  }

  /**
   * Send the torch state to the camera at once. Calls are not held back until the previous one has finished:
   * a call takes tens of milliseconds, and waiting would swallow the short gap between two dots (the light
   * would stay on). The camera takes them in the order they are made.
   */
  private async sendTorch(on: boolean): Promise<void> {
    const track = this.camera.track;
    if (!track || this.torchApplied === on) return;
    this.torchApplied = on;
    try {
      await track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
    } catch {
      this.torchApplied = !on;
      this.torchState.set('error');
    }
  }

  private edgeTimer(source: 'rx' | 'tx', perfMs: number, fn: () => void): void {
    const timers = this.edgeTimers[source];
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, Math.max(0, perfMs - performance.now()));
    timers.add(id);
  }

  private cancelTimers(): void {
    for (const timers of Object.values(this.edgeTimers)) {
      for (const id of timers) clearTimeout(id);
      timers.clear();
    }
  }
}
