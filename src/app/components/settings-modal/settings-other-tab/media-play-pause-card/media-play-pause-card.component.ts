/**
 * Morse Code Studio
 */

import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../../../services/confirm.service';
import { SettingsService } from '../../../../services/settings.service';
import { HelpLinkButtonComponent } from '../../../settings-items/help-link-button/help-link-button.component';
import { ItemShellComponent } from '../../../settings-items/item-shell/item-shell.component';

/**
 * Settings card — Media Play/Pause.
 *
 * One switch. When on, a headset button or media key (Play/Pause) does what Enter or the
 * Play/Pause button does on the screen that is shown (see `MediaPlayPauseService` and
 * `AppComponent.onMediaPlayPause()`). The Mic Bias Input uses the same key as a straight key,
 * so only one of the two can be on; switching this on asks first.
 */
@Component({
  selector: 'app-media-play-pause-card',
  standalone: true,
  imports: [ItemShellComponent, HelpLinkButtonComponent],
  template: `
<app-item-shell cardId="media-play-pause-card" title="Media Play/Pause"
                [enabled]="settings.settings().mediaPlayPauseEnabled"
                (enabledChange)="onEnabledChange($event)">
  <div class="cw-hint">
    A headset button or a keyboard media key (Play/Pause) does what Enter or the Play/Pause button does on
    the screen you are on, in the main screen and in full screen. Your browser must pass media keys to the page.
    A silent sound plays in the background while this is on, because browsers send headset buttons only to a
    page that is playing media. Not expected to work on iPhone or iPad (iOS).
    <app-help-link-button section="s11-7" label="Help: Media Play/Pause" />
  </div>
  <ul class="mpp-list">
    <li><strong>Send on Enter:</strong> sends the typed text, or pauses and resumes a send in progress.</li>
    <li><strong>Live:</strong> starts or stops sending.</li>
    <li><strong>Copy practice:</strong> starts, pauses, resumes, or goes to the next exercise.</li>
    <li><strong>Send practice:</strong> starts, checks, or goes to the next round.</li>
    <li><strong>Loaded audio file:</strong> plays or pauses it.</li>
  </ul>
  <div class="cw-hint">
    It does nothing while a dialog is open or while the CW decoder is listening. On Chrome for Android a
    Bluetooth headset may need two presses to resume after a pause, because the browser drops one of its
    alternating Pause and Play requests; a wired headset or a keyboard media key reports every press.
  </div>
  @if (settings.settings().mediaPlayPauseEnabled && settings.settings().micBiasInputEnabled) {
    <div class="conflict-warning">
      The Mic Bias Input (Settings &rarr; Inputs) is also on and has the key, so this does nothing until it is off.
    </div>
  }
</app-item-shell>`,
  styles: [`
    :host { display: contents; }
    .mpp-list { margin: .4rem 0; padding-left: 1.2rem; font-size: .85rem; color: #bbb; }
    .mpp-list li { margin: .2rem 0; }
  `],
})
export class MediaPlayPauseCardComponent {
  readonly settings = inject(SettingsService);
  private readonly confirm = inject(ConfirmService);

  /** Both settings use the Play/Pause key, so switching this on asks before it turns the Mic Bias Input off. */
  async onEnabledChange(checked: boolean): Promise<void> {
    if (checked && this.settings.settings().micBiasInputEnabled) {
      const ok = await this.confirm.ask({
        title: 'Turn off Mic Bias Input?',
        message: 'The Mic Bias Input and Media Play/Pause both use the headset Play/Pause button, so only one of them can '
          + 'be on. Turn on Media Play/Pause and turn off the Mic Bias Input?',
        confirmLabel: 'Use as Play/Pause',
        cancelLabel: 'Keep Mic Bias Input',
      });
      if (!ok) return;
      this.settings.update({ mediaPlayPauseEnabled: true, micBiasInputEnabled: false });
      return;
    }
    this.settings.update({ mediaPlayPauseEnabled: checked });
  }
}
