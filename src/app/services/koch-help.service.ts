/**
 * Morse Code Studio
 */

import { Injectable, computed, effect, signal, untracked } from '@angular/core';
import { SettingsService } from './settings.service';
import { MorseEncoderService } from './morse-encoder.service';
import { AudioGateService } from './audio-gate.service';
import { MORSE_TABLE } from '../morse-table';
import { kochNewChars } from '../data/koch-lessons';

/** Which practice the lesson help belongs to. */
export type KochHelpKind = 'copy' | 'send';

/** One new character of the lesson as the help overlay shows it. */
export interface KochHelpCell {
  char: string;
  /** The full dots and dashes of the character */
  morse: string;
  /** The part already sounded */
  revealed: string;
  state: 'pending' | 'playing' | 'done';
}

/** How long the overlay stays after the sound ends. */
const OVERLAY_LINGER_MS = 600;

/** The pause after the help is cut short and before the round starts, so the first tone is not placed while the help is torn down. */
const INTERRUPT_DELAY_MS = 1000;

/** What the overlay is showing. */
type KochHelpMode = 'help' | 'countdown' | null;

/**
 * Koch Help Service — plays the characters a Koch lesson introduces and shows them with their
 * dots and dashes, before the lesson starts (Copy and Send practice).
 *
 * The sound is a local-only encoder replay (sidetone and vibration, never an external route);
 * the overlay follows the encoder's `replayProgress`. The first Start of each lesson in a page
 * session plays it automatically (`beforeRound`); the learner then presses Start again, which
 * begins the round. The help button plays it again on request (`toggle`), also while a lesson is paused.
 *
 * The same overlay shows the Start Countdown (`showCountdown`, driven by `StartCountdownService`);
 * the lesson has no countdown of its own.
 */
@Injectable({ providedIn: 'root' })
export class KochHelpService {
  /** What the overlay shows: the lesson's characters, the countdown, or nothing */
  readonly mode = signal<KochHelpMode>(null);

  /** The overlay is on screen (while playing and for a moment after, or during the countdown) */
  readonly visible = computed(() => this.mode() !== null);

  /** Characters of the introduction being shown */
  private readonly chars = signal<string[]>([]);
  /** The sound has ended; the overlay is lingering */
  private readonly finished = signal(false);
  /** The number shown during the countdown */
  private readonly count = signal(0);

  /** The introduction sound is playing */
  readonly playing = computed(() => this.mode() === 'help' && !this.finished());

  /** One cell per character with how much of it has sounded */
  readonly cells = computed<KochHelpCell[]>(() => {
    if (this.mode() === 'countdown') {
      return [{ char: String(this.count()), morse: '', revealed: '', state: 'playing' as const }];
    }
    const done = this.finished();
    const progress = this.encoder.replayProgress();
    // The replay text is "K M": character i sits at index 2i
    const current = progress ? Math.floor(progress.index / 2) : -1;
    return this.chars().map((char, i) => {
      const morse = MORSE_TABLE[char] ?? '';
      if (done || i < current) return { char, morse, revealed: morse, state: 'done' as const };
      if (i === current) return { char, morse, revealed: progress?.pattern ?? '', state: 'playing' as const };
      return { char, morse, revealed: '', state: 'pending' as const };
    });
  });

  /** Lessons already introduced in this page session ("copy:3") */
  private readonly introduced = new Set<string>();
  private countdownTimer: ReturnType<typeof setInterval> | null = null;
  /** What to do when the countdown on screen reaches its end */
  private countdownProceed: (() => void) | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  /** The round that waits for the pause after an interrupted help */
  private interruptTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private settings: SettingsService,
    private encoder: MorseEncoderService,
    private audioGate: AudioGateService,
  ) {
    encoder.replayCompleted$.subscribe(() => this.onCompleted());
    // A replay that ends without completing was stopped or cleared: close the overlay
    effect(() => {
      if (this.playing() && !this.encoder.replayPending()) this.dismiss();
    });
    // A countdown belongs to the mode it was started in: leaving the mode drops it
    const encoderMode = computed(() => this.settings.settings().encoderMode);
    effect(() => {
      encoderMode();
      untracked(() => this.cancelPending());
    });
  }

  /** The practice mode in use when it is a Koch lesson, otherwise null. */
  kind(): KochHelpKind | null {
    const s = this.settings.settings();
    if (s.encoderMode === 'practice' && s.practiceContentMode === 'koch') return 'copy';
    if (s.encoderMode === 'send-practice' && s.sendPracticeContentMode === 'koch') return 'send';
    return null;
  }

  /** Play the current lesson's characters, or stop them while they play. */
  toggle(): void {
    if (this.playing()) {
      this.encoder.stopReplay();
      this.dismiss();
      return;
    }
    if (this.mode() === 'countdown') return;
    const kind = this.kind();
    if (kind && this.play(this.lesson(kind), kind) && !this.introduced.has(this.key(kind))) {
      this.introduced.add(this.key(kind));
    }
  }

  /**
   * Called by a practice before it begins a round. The first start of a Koch lesson plays the
   * introduction and the learner presses Start again. Returns true when it took over (the caller
   * does nothing), false when the caller should begin the round itself. When the introduction is
   * cut short, `proceed` (what begins the round) runs after a 1 s pause instead.
   */
  beforeRound(kind: KochHelpKind, proceed: () => void): boolean {
    if (this.kind() !== kind) return false;
    // The round is already waiting for the pause
    if (this.interruptTimer) return true;
    const key = this.key(kind);
    if (!this.introduced.has(key)) {
      this.introduced.add(key);
      return this.play(this.lesson(kind), kind);
    }
    // Start pressed during the introduction: skip the rest of it, then begin the round after a pause
    if (this.playing()) {
      this.encoder.stopReplay();
      this.dismiss();
      this.interruptTimer = setTimeout(() => {
        this.interruptTimer = null;
        proceed();
      }, INTERRUPT_DELAY_MS);
      return true;
    }
    return false;
  }

  /** The lesson was just heard (Learn's handoff, which plays it in the guide): the next Start begins the round without the help. */
  skipIntroduction(kind: KochHelpKind): void {
    this.introduced.add(this.key(kind));
  }

  /** True while the next Start of this Koch lesson plays the new characters first (not yet heard in this page session). */
  introductionPending(kind: KochHelpKind): boolean {
    return this.kind() === kind && !this.introduced.has(this.key(kind));
  }

  /** Count down `seconds` numbers (one per `stepMs`) in the overlay, then call `proceed`. */
  showCountdown(seconds: number, stepMs: number, proceed: () => void): void {
    this.clearTimers();
    this.count.set(seconds);
    this.countdownProceed = proceed;
    this.mode.set('countdown');
    this.countdownTimer = setInterval(() => {
      if (this.count() > 1) {
        this.count.update(n => n - 1);
        return;
      }
      this.skipCountdown();
    }, stepMs);
  }

  /** End the countdown on screen now and do what it was counting down to. */
  skipCountdown(): void {
    const proceed = this.countdownProceed;
    this.dismiss();
    proceed?.();
  }

  /** Drop a countdown that is running (the practice was aborted or started at once). */
  cancelPending(): void {
    if (this.interruptTimer) {
      clearTimeout(this.interruptTimer);
      this.interruptTimer = null;
    }
    if (this.mode() === 'countdown') this.dismiss();
  }

  private key(kind: KochHelpKind): string {
    return `${kind}:${this.lesson(kind)}`;
  }

  private lesson(kind: KochHelpKind | null): number {
    const s = this.settings.settings();
    return kind === 'send' ? s.sendPracticeKochLesson : s.practiceKochLesson;
  }

  private play(lesson: number, kind: KochHelpKind): boolean {
    // With sound stopped it is turned on first; the help plays when it is audible. A wait that ends without
    // sound leaves the introduction unplayed, so it is offered again.
    if (this.audioGate.needsWake()) {
      void this.audioGate.ensureSound().then(ok => {
        if (ok) this.playNow(lesson, kind);
        else this.introduced.delete(this.key(kind));
      });
      return true;
    }
    return this.playNow(lesson, kind);
  }

  private playNow(lesson: number, kind: KochHelpKind): boolean {
    const chars = [...kochNewChars(lesson)];
    // Send practice plays at the speed the learner keys at, as it is the hint for what to key
    const wpm = kind === 'send' ? this.settings.settings().keyerWpm : null;
    if (!this.encoder.startReplay(chars.join(' '), true, wpm)) return false;
    this.chars.set(chars);
    this.finished.set(false);
    this.clearTimers();
    this.mode.set('help');
    return true;
  }

  private onCompleted(): void {
    if (!this.playing()) return;
    this.finished.set(true);
    this.clearTimers();
    this.hideTimer = setTimeout(() => this.dismiss(), OVERLAY_LINGER_MS);
  }

  private dismiss(): void {
    this.clearTimers();
    this.countdownProceed = null;
    this.mode.set(null);
    this.finished.set(false);
  }

  private clearTimers(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }
}
