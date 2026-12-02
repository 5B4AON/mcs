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
    A headset button or a keyboard media key (Play/Pause) does what Enter or the on-screen Play/Pause button
    does, in the main screen and in full screen: it sends or stops, or starts, pauses and continues a practice
    or a loaded audio file. It does nothing while a dialog is open or the CW decoder is listening.
    <app-help-link-button section="s11-7" label="Help: Media Play/Pause" />
  </div>
  <ul class="mpp-list">
    <li><strong>Android, Bluetooth headset:</strong> pause takes one press. Starting may need two separate presses
      with a pause between them (not a double click).</li>
    <li><strong>Silent sound:</strong> the app plays one so the browser sends the headset buttons to it. It can
      pause music in another app when you open the app, and the app steps aside when another app starts playing.</li>
    <li><strong>iPhone:</strong> one press each, but the headset does not answer once the app leaves the screen.</li>
  </ul>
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
