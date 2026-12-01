/**
 * Morse Code Studio
 */

import { Injectable } from '@angular/core';
import { SettingsService } from './settings.service';

/**
 * Vibration Output Service — haptic feedback when keying (TX or RX).
 *
 * Uses the Vibration API (`navigator.vibrate()`) to produce tactile
 * feedback that mirrors sidetone: the device vibrates while the key
 * is down and stops when it goes up.
 *
 * **Enhanced mode** compensates for the Android vibration motor, which spins
 * up slowly and keeps coasting after it is switched off, so short gaps fill in
 * and neighbouring dots blur into one:
 *  1. Keyed input: a short pre-pulse pattern on key-down primes the motor.
 *     The vibration is never extended past key-up, because that would eat
 *     into the gap before the next dot.
 *  2. Played characters (`schedulePattern()`): each pulse is shortened a
 *     little and the gap after it grows by the same amount, so the gaps stay
 *     clear without changing the character's length.
 *
 * **Android only.** The Vibration API is available in most Android
 * browsers (Chrome, Firefox, Edge). iOS Safari does not support
 * `navigator.vibrate()` at all, and desktop browsers may silently
 * ignore it.
 *
 * Implementation notes:
 *  - `vibrate(10000)` starts a long continuous buzz.
 *  - To cancel, `vibrate(1)` replaces the running vibration with an
 *    imperceptible 1 ms pulse. `vibrate(0)` silently fails to cancel
 *    on some Android devices/browsers, so we avoid it.
 *  - A 10-second safety timeout auto-cancels vibration in case
 *    `touchend` or `keyUp()` is never delivered.
 */
@Injectable({ providedIn: 'root' })
export class VibrationOutputService {

  /** True when vibration is currently active */
  private active = false;

  /** Safety timeout that auto-stops vibration after 10 s */
  private safetyTimeout: ReturnType<typeof setTimeout> | null = null;

  /** When (performance.now) the last played character's pattern ends, and who it was for */
  private patternEnd = 0;
  private patternSource: 'rx' | 'tx' = 'tx';

  /** Whether the Vibration API is available on this device */
  readonly supported: boolean;

  /** Pre-pulse pattern: 5 ms buzz, 1 ms gap, then 10 s sustained buzz */
  private static readonly PREPULSE_PATTERN = [5, 1, 10_000];

  /** Enhanced mode: most of a pulse (ms) that moves into the gap after it, and the share of the pulse it may take */
  private static readonly GAP_BOOST_MS = 20;
  private static readonly GAP_BOOST_SHARE = 0.4;

  constructor(private settings: SettingsService) {
    this.supported = typeof navigator !== 'undefined'
      && typeof navigator.vibrate === 'function';
  }

  /** Key down — start vibrating if enabled and forward mode matches */
  keyDown(source: 'rx' | 'tx' = 'tx'): void {
    if (!this.settings.settings().vibrateEnabled) return;
    const fwd = this.settings.settings().vibrateForward;
    if (fwd !== 'both' && fwd !== source) return;
    if (!this.supported) return;

    if (this.active) return;   // already vibrating

    if (this.settings.settings().vibrateEnhanced) {
      // Enhanced: pre-pulse pattern to prime the motor
      navigator.vibrate(VibrationOutputService.PREPULSE_PATTERN);
    } else {
      navigator.vibrate(10000);
    }
    this.active = true;

    // Safety: auto-stop after 10 s in case keyUp() is never called
    this.safetyTimeout = setTimeout(() => this.keyUp(), 10_000);
  }

  /** Key up — stop vibrating */
  keyUp(): void {
    if (!this.active) return;

    if (this.safetyTimeout) {
      clearTimeout(this.safetyTimeout);
      this.safetyTimeout = null;
    }

    navigator.vibrate(1);
    this.active = false;
  }

  /**
   * Vibrate one character as a single pattern (on, off, on, ...) built from its elements, so the
   * phone times the gaps itself instead of one JavaScript timer per dot. Call it when the
   * character starts sounding; `offset` is each element's start in ms from then.
   */
  schedulePattern(elements: { offset: number; dur: number }[], source: 'rx' | 'tx' = 'tx'): void {
    if (!this.settings.settings().vibrateEnabled) return;
    const fwd = this.settings.settings().vibrateForward;
    if (fwd !== 'both' && fwd !== source) return;
    if (!this.supported || elements.length === 0) return;

    const enhanced = this.settings.settings().vibrateEnhanced;
    const pattern: number[] = [];
    elements.forEach((e, i) => {
      const next = elements[i + 1];
      const boost = enhanced && next
        ? Math.min(VibrationOutputService.GAP_BOOST_MS, Math.floor(e.dur * VibrationOutputService.GAP_BOOST_SHARE))
        : 0;
      pattern.push(Math.max(1, Math.round(e.dur - boost)));
      if (next) pattern.push(Math.max(1, Math.round(next.offset - e.offset - e.dur + boost)));
    });
    const last = elements[elements.length - 1];
    this.patternEnd = performance.now() + last.offset + last.dur;
    this.patternSource = source;
    navigator.vibrate(pattern);
  }

  /** Cut off a character pattern that is still running for `source` (a stopped or aborted playback) */
  cancelPattern(source: 'rx' | 'tx' = 'tx'): void {
    if (!this.supported || this.patternSource !== source || performance.now() >= this.patternEnd) return;
    this.patternEnd = 0;
    navigator.vibrate(1);
  }

  /** Force-stop any active vibration (e.g. on component destroy) */
  stop(): void {
    this.active = true;  // ensure keyUp() runs
    this.keyUp();
    this.patternEnd = 0;
    if (this.supported) navigator.vibrate(1);
    this.active = false;
  }
}
