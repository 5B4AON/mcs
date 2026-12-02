/**
 * Morse Code Studio
 */

import { Component, Input, inject, signal } from '@angular/core';
import { ConfirmService } from '../../../services/confirm.service';
import { FlashlightOutputService } from '../../../services/flashlight-output.service';
import { isTouchDevice } from '../../../services/settings-common';
import { AppSettings } from '../../../services/settings.service';
import { ItemShellComponent } from '../item-shell/item-shell.component';
import { HelpLinkButtonComponent } from '../help-link-button/help-link-button.component';
import { SETTINGS_SCOPE } from '../settings-scope';
import { StepperComponent } from '../stepper/stepper.component';
import { FlashlightMethod } from './flashlight-item.model';

/**
 * Settings item — Flashlight Output (a light that flashes while the key is down).
 *
 * The phone's rear flashlight or the whole screen turning white, one at a time. The camera is only opened
 * (for the rear flashlight) and the screen flash only runs in live Settings, after a click; a wizard draft
 * just records the choice. Switching the whole-screen flash on first shows a photosensitivity question.
 * Card in Settings, flat block in wizard steps.
 */
@Component({
  selector: 'app-flashlight-item',
  standalone: true,
  imports: [ItemShellComponent, HelpLinkButtonComponent, StepperComponent],
  templateUrl: './flashlight-item.component.html',
  styles: [':host { display: contents; }'],
})
export class FlashlightItemComponent {
  /** Card look (Settings) or flat look (wizard step) */
  @Input() mode: 'card' | 'embedded' = 'card';

  readonly scope = inject(SETTINGS_SCOPE);
  readonly flashlight = inject(FlashlightOutputService);
  private readonly confirm = inject(ConfirmService);

  /** Current values from the scope */
  readonly s = this.scope.value;

  /** Above this speed the camera hardware cannot switch the LED fast enough for the dots to stay apart (measured on a Galaxy S23) */
  readonly torchMaxWpm = 20;

  /** A test is running */
  readonly testing = signal(false);

  /** What the last test or camera attempt said (empty = nothing to report) */
  readonly note = signal('');

  /** The rear flashlight is offered on phones and tablets with a camera (and kept when it is already chosen) */
  get torchOffered(): boolean {
    return this.flashlight.torchPossible && (isTouchDevice() || this.s().flashlightMethod === 'torch');
  }

  /** Master switch */
  async onEnabledChange(on: boolean): Promise<void> {
    this.note.set('');
    if (!on) {
      this.scope.update({ flashlightEnabled: false });
      return;
    }
    if (this.scope.isLive && this.s().flashlightMethod === 'screen' && !(await this.askPhotosensitivity())) return;
    this.scope.update({ flashlightEnabled: true });
    if (this.scope.isLive && this.s().flashlightMethod === 'torch') await this.openTorch();
  }

  /** Method select */
  async onMethodChange(event: Event): Promise<void> {
    const el = event.target as HTMLSelectElement;
    const method = el.value as FlashlightMethod;
    this.note.set('');
    if (this.scope.isLive && this.s().flashlightEnabled && method === 'screen' && !(await this.askPhotosensitivity())) {
      el.value = this.s().flashlightMethod;
      return;
    }
    this.scope.update({ flashlightMethod: method });
    if (this.scope.isLive && this.s().flashlightEnabled && method === 'torch') await this.openTorch();
  }

  /** Handle a string setting change */
  onSettingChange(key: keyof AppSettings, event: Event): void {
    this.scope.update({ [key]: (event.target as HTMLSelectElement).value } as Partial<AppSettings>);
  }

  /** Flash three times so the user can see the chosen light work */
  async test(): Promise<void> {
    if (this.testing()) return;
    this.testing.set(true);
    this.note.set('');
    const message = await this.flashlight.test(this.s().flashlightMethod);
    if (message) this.note.set(message);
    this.testing.set(false);
  }

  /** Text for the rear flashlight's state while it is the chosen method */
  torchStatus(): string {
    switch (this.flashlight.torchState()) {
      case 'ready': return 'Rear flashlight ready.';
      case 'starting': return 'Opening the camera…';
      case 'permission': return 'The camera needs your permission. Press Test flashlight and allow it.';
      case 'unsupported': return 'This phone does not let the browser switch the flashlight. Choose the whole-screen flash instead.' + (this.flashlight.diagnostic ? ` (${this.flashlight.diagnostic})` : '');
      case 'error': return 'The flashlight could not be switched. Press Test flashlight to try again.';
      default: return '';
    }
  }

  private async openTorch(): Promise<void> {
    await this.flashlight.startTorch(true);
    const state = this.flashlight.torchState();
    if (state === 'permission' || state === 'error') this.note.set(this.flashlight.cameraMessage());
  }

  private askPhotosensitivity(): Promise<boolean> {
    return this.confirm.ask({
      title: 'Flash the whole screen?',
      message: 'Flashing light can trigger seizures in people with photosensitive epilepsy. '
        + 'Turn this on only if that does not apply to anyone looking at the screen. '
        + 'The screen flashes at the speed of your Morse, so a slower speed is gentler.',
      confirmLabel: 'Turn on',
      cancelLabel: 'Cancel',
    });
  }
}
