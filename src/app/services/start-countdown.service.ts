/**
 * Morse Code Studio
 */

import { Injectable, computed } from '@angular/core';
import { SettingsService } from './settings.service';
import { KochHelpService } from './koch-help.service';
import { AudioGateService } from './audio-gate.service';

/** How long each number of the Start Countdown is shown. */
const STEP_MS = 1000;

/**
 * Start Countdown Service — the optional countdown before anything starts playing.
 *
 * Every user-initiated start goes through `run()`: Send on Enter, Copy practice and Send practice,
 * and optionally the start after a pause and a replay. With the setting off it calls the action at once; with it
 * on, the big numbers appear in the Koch help overlay (`KochHelpService`) and the action runs when
 * they have counted down.
 * Pressing the start button again during the countdown skips the rest of it. Before either, `AudioGateService`
 * turns the sound on when it is stopped (and waits until it is audible); if that is cancelled or fails, nothing starts.
 */
@Injectable({ providedIn: 'root' })
export class StartCountdownService {
  /** A countdown is on screen */
  readonly counting = computed(() => this.kochHelp.mode() === 'countdown');

  constructor(
    private settings: SettingsService,
    private kochHelp: KochHelpService,
    private audioGate: AudioGateService,
  ) {}

  /**
   * Run `start` now, or after the countdown when the setting is on. A start that goes on after a
   * pause (`resuming`) counts down only while "Apply when resuming after a pause" is ticked, a
   * replay (`replay`) only while "Apply on replay" is ticked, and a paused replay that goes on
   * needs both.
   */
  run(start: () => void, kind: { resuming?: boolean; replay?: boolean } = {}): void {
    if (this.counting()) {
      this.kochHelp.skipCountdown();
      return;
    }
    if (this.audioGate.needsWake()) {
      void this.audioGate.ensureSound().then(ok => { if (ok) this.run(start, kind); });
      return;
    }
    const s = this.settings.settings();
    if (!s.startCountdownEnabled || (kind.resuming && !s.startCountdownOnResume) || (kind.replay && !s.startCountdownOnReplay)) {
      start();
      return;
    }
    this.kochHelp.showCountdown(s.startCountdownSeconds, STEP_MS, start);
  }
}
