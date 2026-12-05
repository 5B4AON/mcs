/**
 * Morse Code Studio
 */

import { Component, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfirmService } from '../../../services/confirm.service';
import { AppSettings } from '../../../services/settings.service';
import { DecoderSource } from '../../../services/settings-common';
import { HelpLinkButtonComponent } from '../help-link-button/help-link-button.component';
import { ItemShellComponent } from '../item-shell/item-shell.component';
import { SETTINGS_SCOPE } from '../settings-scope';

/**
 * Settings item — Mic Bias Input.
 *
 * A headset button that shorts the microphone line to ground (or any button that sends the
 * Play/Pause media key) keys Morse as a straight key. It shares the key with Media Controls
 * (Settings → Other), so only one of the two can be on; switching this on asks first.
 */
@Component({
  selector: 'app-mic-bias-input-item',
  standalone: true,
  imports: [FormsModule, ItemShellComponent, HelpLinkButtonComponent],
  template: `
<app-item-shell cardId="mic-bias-input-card" title="Mic Bias Input" [mode]="mode"
                [enabled]="s().micBiasInputEnabled"
                (enabledChange)="onEnabledChange($event)">
  <span item-badges>
    <span class="source-badge" [class.source-rx]="s().micBiasInputSource === 'rx'" [class.source-tx]="s().micBiasInputSource === 'tx'">{{ s().micBiasInputSource === 'rx' ? 'RX' : 'TX' }}</span>
  </span>

  @if (part === 'all') {
    <div class="keyer-hint">
      Keys Morse as a straight key from a button that shorts the microphone line of a wired headset to ground:
      the centre button of a phone headset, or a push button wired between the microphone and ground contacts of a
      4-pole 3.5 mm plug. Only the direct short (0 to about 100 ohms) reaches the app; buttons with a resistor are
      taken by the system as volume or voice-assistant keys. A USB sound card (not a computer's built-in jack) or
      headset button that sends the Play/Pause media key works the same way. Not expected to work on iPhone or iPad (iOS).
      <app-help-link-button section="s7-9" label="Help: Mic Bias Input" />
    </div>

    @if (s().mediaPlayPauseEnabled) {
      <div class="conflict-warning">
        Media Controls (Settings &rarr; Other) is also on and uses the same key. While both are on, this input has
        the Play/Pause key and the Play / Pause control of Media Controls does nothing.
      </div>
    }
  }

  @if (part === 'all' || part === 'source') {
    <label>Used for:
      <select [value]="s().micBiasInputSource" (change)="onSourceChange($event)">
        <option value="rx">RX &mdash; received morse</option>
        <option value="tx">TX &mdash; transmitted morse</option>
      </select>
      <app-help-link-button section="s6-1" label="Help: RX and TX" />
    </label>
  }

  @if (part === 'all') {
    <div class="card-section-divider"></div>
  }

  @if (part === 'all' || part === 'identity') {
    <label>Name:
      <input type="text" [value]="s().micBiasInputName"
             (input)="onTextChange('micBiasInputName', $event)"
             placeholder="e.g. callsign (optional)"
             maxlength="20">
    </label>

    <label>Colour:
      <div class="card-color-row">
        <input type="color" class="color-pill"
               [ngModel]="s().micBiasInputColor || '#ffffff'"
               (ngModelChange)="scope.update({ micBiasInputColor: $event })">
        @if (s().micBiasInputColor) {
          <button type="button" class="card-color-clear"
                  (click)="scope.update({ micBiasInputColor: '' })" title="Clear colour">&#10005;</button>
        }
      </div>
    </label>
  }
</app-item-shell>`,
  styles: [':host { display: contents; }'],
})
export class MicBiasInputItemComponent {
  /** Card look (Settings) or flat look (wizard step) */
  @Input() mode: 'card' | 'embedded' = 'card';

  /** A wizard step can show one part of the card; Settings shows all of it. */
  @Input() part: 'all' | 'source' | 'identity' = 'all';

  readonly scope = inject(SETTINGS_SCOPE);
  private readonly confirm = inject(ConfirmService);

  readonly s = this.scope.value;

  /** Both settings use the Play/Pause key, so switching this on asks before it turns Media Controls off. */
  async onEnabledChange(checked: boolean): Promise<void> {
    if (checked && this.s().mediaPlayPauseEnabled) {
      const ok = await this.confirm.ask({
        title: 'Turn off Media Controls?',
        message: 'Media Controls and the Mic Bias Input both use the headset Play/Pause button, so only one of them can '
          + 'be on. Turn on the Mic Bias Input and turn off Media Controls?',
        confirmLabel: 'Use as straight key',
        cancelLabel: 'Keep Media Controls',
      });
      if (!ok) return;
      this.scope.update({ micBiasInputEnabled: true, mediaPlayPauseEnabled: false });
      return;
    }
    this.scope.update({ micBiasInputEnabled: checked });
  }

  onSourceChange(event: Event): void {
    this.scope.update({ micBiasInputSource: (event.target as HTMLSelectElement).value as DecoderSource });
  }

  onTextChange(key: keyof AppSettings, event: Event): void {
    this.scope.update({ [key]: (event.target as HTMLInputElement).value } as Partial<AppSettings>);
  }
}
