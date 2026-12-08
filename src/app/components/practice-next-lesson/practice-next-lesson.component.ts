/**
 * Morse Code Studio
 */

import { Component, Input } from '@angular/core';
import { PracticeService } from '../../services/practice.service';
import { SendPracticeService } from '../../services/send-practice.service';
import { SettingsService } from '../../services/settings.service';
import { KOCH_LESSON_COUNT, kochNewChars, kochPool } from '../../data/koch-lessons';
import { KOCH_ADVANCE_ACCURACY, KochRecommendation, kochLongerRound, kochRecommendation, sendKochRecommendation } from '../settings-items/practice/practice-ui.utils';

/**
 * Koch method advice under a practice result: with an accuracy above 90 % it
 * recommends the next lesson and offers a button that moves to it. Nothing
 * changes by itself; the lesson only changes when the learner clicks. Shown
 * nowhere for other content types or lower scores. After the last lesson it
 * congratulates the learner (the fireworks are drawn by the output area itself,
 * see `PracticeService.kochFinished`).
 */
@Component({
  selector: 'app-practice-next-lesson',
  standalone: true,
  template: `
    @if (recommendation; as rec) {
      <div class="next-lesson" aria-live="polite">
        @if (rec.kind === 'next') {
          <span class="next-lesson-action">
            <button type="button" class="pill-btn pill-primary" (click)="goTo(rec.lesson)">Go to lesson {{ rec.lesson }}</button>
          </span>
          @if (longerRound; as longer) {
            <span class="next-lesson-note t"><span class="se">Longer rounds help the sounds stick. If you like, try {{ longer.count }} groups of {{ longer.size }}.</span></span>
            <span class="next-lesson-action">
              <button type="button" class="pill-btn pill-accent" (click)="openSettings()">Go to settings</button>
            </span>
          }
        } @else {
          <div class="finale">
            <strong class="finale-title">Congratulations!</strong>
            <span>You scored over 90 % in the last lesson and have completed all {{ lessonCount }} Koch lessons.</span>
            <span>Brilliant work!</span>
          </div>
        }
      </div>
    }
    @if (retry) {
      <div class="next-lesson" aria-live="polite">
        <span class="next-lesson-text">
          <span class="t"><span class="se">Not there yet, and that is normal. Listen once more: press Enter to play again.</span></span>
          @if (confusions; as confused) {
            <span class="next-lesson-note t"><span class="se">{{ confused }}</span></span>
          }
        </span>
      </div>
    }
    @if (showLetters) {
      <div class="learned" role="group" [attr.aria-label]="'Letters learned: lesson ' + lesson + ' of ' + lessonCount">
        <span class="learned-title t"><span class="se">Lesson {{ lesson }} of {{ lessonCount }}</span></span>
        <span class="learned-row">
          @for (char of letters; track $index) {
            <span class="learned-char se" [class.newest]="isNewest(char)">{{ char }}</span>
          }
        </span>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
      /* The output area breaks anywhere; these messages wrap whole words */
      word-break: normal;
      overflow-wrap: break-word;
    }
    .next-lesson {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: .5rem;
      margin-top: .75rem;
      font-family: system-ui, sans-serif;
      font-size: .85rem;
      /* The full-screen text area has a huge line height; without this the button and the two lines inherit it */
      line-height: 1.3;
      color: inherit;
    }
    .next-lesson-text {
      display: flex;
      flex-direction: column;
    }
    .next-lesson:has(.finale) {
      align-items: center;
    }
    .finale {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: .2rem;
      width: 100%;
      text-align: center;
      line-height: 1.3;
    }
    .finale-title {
      font-size: 1.15rem;
    }
    .next-lesson-note {
      opacity: .75;
      font-size: .8rem;
    }
    .learned {
      display: flex;
      flex-direction: column;
      gap: .25rem;
      margin-top: .6rem;
      font-family: system-ui, sans-serif;
      font-size: .8rem;
      line-height: 1.3;
      word-break: normal;
    }
    .learned-title {
      font-weight: 700;
    }
    .learned-row {
      display: flex;
      flex-wrap: wrap;
      gap: .25rem;
    }
    .learned-char {
      min-width: 1.5em;
      padding: .1em .35em;
      border: 1px solid currentColor;
      border-radius: 4px;
      text-align: center;
      font-weight: 600;
      opacity: .55;
    }
    .learned-char.newest {
      opacity: 1;
      background: rgba(70, 170, 156, .25);
    }

    /*
     * Main screen: the text sits on the ruled lines of the paper. Every block keeps the output box's own font and line height
     * (so its line boxes and baselines are the box's) and only the text inside is Special Elite (line-height 0), as the other
     * main-screen text does; every spacing is a whole number of rows (1.35em). The full screen is unchanged.
     */
    :host-context(.decoded-text) .next-lesson,
    :host-context(.decoded-text) .learned {
      font: inherit;
      line-height: 1.35em;
      gap: 0;
      margin-top: 1.35em;
      color: inherit;
    }
    /* The pill follows the accuracy line directly (one row higher than the other advice blocks) */
    :host-context(.decoded-text) .next-lesson:has(.next-lesson-action) {
      margin-top: 0;
    }
    /* The button has a line of its own, two rows high with the pill centred in it, so the text after it stays on the lines */
    :host-context(.decoded-text) .next-lesson-action {
      display: flex;
      align-items: center;
      height: 2.7em;
    }
    :host-context(.decoded-text) .learned {
      margin-top: 0;
      gap: 0;
    }
    :host-context(.decoded-text) .t {
      display: block;
    }
    :host-context(.decoded-text) .se {
      font-family: 'Special Elite', 'Courier New', Courier, monospace;
      font-size: .95em;
      font-weight: 400;
      line-height: 0;
    }
    :host-context(.decoded-text) .next-lesson-note {
      font-size: inherit;
      opacity: .75;
    }
    :host-context(.decoded-text) .learned-title {
      font-size: inherit;
    }
    /* The title stays bold on the paper (Special Elite has no bold face, so the browser draws one) */
    :host-context(.decoded-text) .learned-title .se {
      font-weight: 700;
    }
    :host-context(.decoded-text) .next-lesson .pill-btn {
      line-height: 1.2;
    }
    :host-context(.decoded-text) .learned-row {
      display: block;
    }
    :host-context(.decoded-text) .learned-char {
      display: inline;
      min-width: 0;
      padding: 0;
      margin-right: .6em;
      border: none;
      border-radius: 0;
      font-weight: 400;
    }
    :host-context(.decoded-text) .learned-char.newest {
      background: none;
      text-decoration: underline;
      text-underline-offset: .2em;
    }
  `],
})
export class PracticeNextLessonComponent {
  /** The accuracy shown in the result (a round, or the average of a session) */
  @Input() accuracy = 0;

  /** Whose Koch lesson the advice is about: Copy practice (default) or Send practice */
  @Input() kind: 'copy' | 'send' = 'copy';

  readonly lessonCount = KOCH_LESSON_COUNT;

  constructor(
    private settings: SettingsService,
    private practice: PracticeService,
    private sendPractice: SendPracticeService,
  ) {}

  /** The advice for the current accuracy, or null when there is none */
  get recommendation(): KochRecommendation | null {
    return this.kind === 'send'
      ? sendKochRecommendation(this.settings.settings(), this.accuracy)
      : kochRecommendation(this.settings.settings(), this.accuracy);
  }

  /** Copy practice in a Koch lesson: the extra guidance (the learned letters, below the pass mark what to listen for, and a hint after a pass) is shown. */
  private get kochCopy(): boolean {
    return this.kind === 'copy' && this.settings.settings().practiceContentMode === 'koch';
  }

  get lesson(): number {
    return this.settings.settings().practiceKochLesson;
  }

  /** The characters of lessons 1 to the current one */
  get letters(): string[] {
    return kochPool(this.lesson);
  }

  isNewest(char: string): boolean {
    return kochNewChars(this.lesson).includes(char);
  }

  get showLetters(): boolean {
    return this.kochCopy && this.recommendation?.kind !== 'complete';
  }

  /** A Koch round below the pass mark */
  get retry(): boolean {
    return this.kochCopy && this.accuracy <= KOCH_ADVANCE_ACCURACY;
  }

  /** A hint for a longer round after a pass, only while the round is short (never changes anything by itself) */
  get longerRound(): { size: number; count: number } | null {
    if (!this.kochCopy) return null;
    const s = this.settings.settings();
    return kochLongerRound(s.practiceCharGroupSize, s.practiceGroupCount);
  }

  /** Which characters were mixed up or missed in the round on screen ("K heard as M"), or null when there is nothing to list (a session average has no single round) */
  get confusions(): string | null {
    if (this.practice.isSessionSummary()) return null;
    const feedback = this.practice.feedback();
    const typed = this.practice.feedbackTyped();
    const mixed = new Set<string>();
    const missed = new Set<string>();
    feedback.forEach((entry, index) => {
      if (entry.ref.trim() === '') return;
      if (entry.result === 'missed') missed.add(entry.ref);
      else if (entry.result === 'incorrect') {
        const heard = (typed[index] ?? '').trim();
        mixed.add(heard ? `${entry.ref} heard as ${heard}` : entry.ref);
      }
    });
    const parts: string[] = [];
    if (mixed.size) parts.push(`Mixed up: ${[...mixed].slice(0, 6).join(', ')}.`);
    if (missed.size) parts.push(`Missed: ${[...missed].slice(0, 8).join(', ')}.`);
    return parts.length ? parts.join(' ') : null;
  }

  /** Open Settings on the Copy Practice card; the result on screen stays */
  openSettings(): void {
    this.practice.settingsRequested$.next();
  }

  /** Move to the lesson and return to the idle practice state */
  goTo(lesson: number): void {
    if (this.kind === 'send') this.sendPractice.goToKochLesson(lesson);
    else this.practice.goToKochLesson(lesson);
  }
}
