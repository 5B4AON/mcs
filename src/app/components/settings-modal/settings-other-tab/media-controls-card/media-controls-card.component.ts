/**
 * Morse Code Studio
 */

import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../../../services/confirm.service';
import { MEDIA_ACTIONS, MediaAction } from '../../../../services/settings-common';
import { SettingsService } from '../../../../services/settings.service';
import { HelpLinkButtonComponent } from '../../../settings-items/help-link-button/help-link-button.component';
import { ItemShellComponent } from '../../../settings-items/item-shell/item-shell.component';

/** The four media controls with the setting that holds each one's action. */
const CONTROL_ROWS: ReadonlyArray<{ key: 'mediaPlayPauseAction' | 'mediaNextAction' | 'mediaPreviousAction' | 'mediaStopAction'; label: string }> = [
  { key: 'mediaPlayPauseAction', label: 'Play / Pause' },
  { key: 'mediaNextAction', label: 'Next' },
  { key: 'mediaPreviousAction', label: 'Previous' },
  { key: 'mediaStopAction', label: 'Stop' },
];

/**
 * Settings card — Media Controls.
 *
 * One switch and one select per media control (Play/Pause, Next, Previous, Stop). When on, a headset
 * button, keyboard media key or lock-screen control does the chosen action: Play/Pause (what Enter or the
 * Play/Pause button does on the screen shown), replay the last word or line, or clear the session (all input and
 * output text). See `MediaControlsService` and `AppComponent.onMediaControl()`. The Mic Bias Input uses the
 * Play/Pause key as a straight key, so only one of the two can be on; switching this on asks first.
 */
@Component({
  selector: 'app-media-controls-card',
  standalone: true,
  imports: [ItemShellComponent, HelpLinkButtonComponent],
  template: `
<app-item-shell cardId="media-controls-card" title="Media Controls"
                [enabled]="settings.settings().mediaPlayPauseEnabled"
                (enabledChange)="onEnabledChange($event)">
  <div class="cw-hint">
    A headset button, a keyboard media key or a lock-screen control does the action you choose for it, in the main
    screen and in full screen. Choose what each of the four controls does. Nothing happens while a dialog is open.
    <app-help-link-button section="s11-7" label="Help: Media Controls" />
  </div>
  @for (row of rows; track row.key) {
    <label>{{ row.label }}:
      <select [value]="settings.settings()[row.key]" (change)="onActionChange(row.key, $event)">
        <option value="play-pause">Play / Pause</option>
        <option value="replay-word">Replay word</option>
        <option value="replay-line">Replay line</option>
        <option value="clear-session">Clear session</option>
        <option value="none">Do nothing</option>
      </select>
    </label>
  }
  <div class="cw-hint">
    <strong>Play / Pause</strong> does what Enter or the on-screen Play/Pause button does: it sends or stops, or
    starts, pauses and continues a practice or a loaded audio file (not while the Audio Decoder is listening).
    <strong>Replay</strong> plays the last word or line of the text on screen again, like the replay button; a press
    while it plays stops it. <strong>Clear session</strong> clears all input and output text, like Clear &rarr; All
    text areas, with no question.
  </div>
  <ul class="mpp-list">
    <li><strong>Android, Bluetooth headset:</strong> pause takes one press. Starting may need two separate presses
      with a pause between them (not a double click). Next, Previous and Stop depend on the headset: many only send
      them on a double or triple press or a long press, and some send nothing.</li>
    <li><strong>Silent sound:</strong> the app plays one so the browser sends the headset buttons to it. It can
      pause music in another app when you open the app, and the app steps aside when another app starts playing.</li>
    <li><strong>iPhone:</strong> one press each, but the headset does not answer once the app leaves the screen.</li>
  </ul>
  @if (settings.settings().mediaPlayPauseEnabled && settings.settings().micBiasInputEnabled) {
    <div class="conflict-warning">
      The Mic Bias Input (Settings &rarr; Inputs) is also on and has the Play/Pause key, so Play / Pause does nothing
      until it is off. Only the Next, Previous and Stop keys of a keyboard or USB device work then: a Bluetooth
      headset or lock-screen control needs the silent sound, which would take the button away from the Mic Bias Input.
    </div>
  }
</app-item-shell>`,
  styles: [`
    :host { display: contents; }
    .mpp-list { margin: .4rem 0; padding-left: 1.2rem; font-size: .85rem; color: #bbb; }
    .mpp-list li { margin: .2rem 0; }
  `],
})
export class MediaControlsCardComponent {
  readonly rows = CONTROL_ROWS;
  readonly settings = inject(SettingsService);
  private readonly confirm = inject(ConfirmService);


  onActionChange(key: typeof CONTROL_ROWS[number]['key'], event: Event): void {
    const value = (event.target as HTMLSelectElement).value as MediaAction;
    if ((MEDIA_ACTIONS as readonly string[]).includes(value)) this.settings.update({ [key]: value });
  }

  /** Both settings use the Play/Pause key, so switching this on asks before it turns the Mic Bias Input off. */
  async onEnabledChange(checked: boolean): Promise<void> {
    if (checked && this.settings.settings().micBiasInputEnabled) {
      const ok = await this.confirm.ask({
        title: 'Turn off Mic Bias Input?',
        message: 'The Mic Bias Input and Media Controls both use the headset Play/Pause button, so only one of them can '
          + 'be on. Turn on Media Controls and turn off the Mic Bias Input?',
        confirmLabel: 'Use Media Controls',
        cancelLabel: 'Keep Mic Bias Input',
      });
      if (!ok) return;
      this.settings.update({ mediaPlayPauseEnabled: true, micBiasInputEnabled: false });
      return;
    }
    this.settings.update({ mediaPlayPauseEnabled: checked });
  }
}
