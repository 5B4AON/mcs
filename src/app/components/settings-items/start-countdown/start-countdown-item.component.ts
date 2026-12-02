/**
 * Morse Code Studio
 */

import { Component, Input, inject } from '@angular/core';
import { ItemShellComponent } from '../item-shell/item-shell.component';
import { HelpLinkButtonComponent } from '../help-link-button/help-link-button.component';
import { SETTINGS_SCOPE } from '../settings-scope';
import { StepperComponent } from '../stepper/stepper.component';
import { START_COUNTDOWN_MAX, START_COUNTDOWN_MIN } from './start-countdown-item.model';

/**
 * Settings item — Start Countdown.
 *
 * Counts down on the screen (3 to 10 seconds) before Send on Enter or a practice starts or resumes
 * playing, so listeners can get ready. Card in Settings; flat in a wizard step, where the enable
 * switch becomes a checkbox inside the body (the card header is not shown).
 */
@Component({
  selector: 'app-start-countdown-item',
  standalone: true,
  imports: [ItemShellComponent, StepperComponent, HelpLinkButtonComponent],
  templateUrl: './start-countdown-item.component.html',
  styles: [':host { display: contents; } .countdown-value { font-weight: 600; margin-top: .6rem; }'],
})
export class StartCountdownItemComponent {
  /** Card look (Settings) or flat look (wizard step) */
  @Input() mode: 'card' | 'embedded' = 'card';

  readonly scope = inject(SETTINGS_SCOPE);

  /** Current values from the scope */
  readonly s = this.scope.value;

  readonly min = START_COUNTDOWN_MIN;
  readonly max = START_COUNTDOWN_MAX;

  onCheckChange(event: Event): void {
    this.scope.update({ startCountdownEnabled: (event.target as HTMLInputElement).checked });
  }

  onResumeChange(event: Event): void {
    this.scope.update({ startCountdownOnResume: (event.target as HTMLInputElement).checked });
  }

  onReplayChange(event: Event): void {
    this.scope.update({ startCountdownOnReplay: (event.target as HTMLInputElement).checked });
  }
}
