/**
 * Morse Code Studio
 */

import { Component, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CameraDecoderControlService } from '../../../services/camera-decoder-control.service';
import { CameraInputService } from '../../../services/camera-input.service';
import { CameraService } from '../../../services/camera.service';
import { ConfirmService } from '../../../services/confirm.service';
import { AppSettings } from '../../../services/settings.service';
import { CwOutputPipeline } from '../cw-detector/cw-detector-item.model';
import { HelpLinkButtonComponent } from '../help-link-button/help-link-button.component';
import { ItemShellComponent } from '../item-shell/item-shell.component';
import { SETTINGS_SCOPE } from '../settings-scope';
import { StepperComponent } from '../stepper/stepper.component';
import {
  CAMERA_EXPOSURE_LEVEL_MAX, CAMERA_EXPOSURE_LEVEL_MIN, CAMERA_SIZE_MAX, CAMERA_SIZE_MIN, cameraExposureMs,
} from './camera-input-item.model';

/**
 * Settings item — Video Decoder (Morse from a blinking light, seen by a camera).
 *
 * The switch only sets the decoder up: it is then listed (as "Video Decoder") in the main screen's Mode list, and
 * choosing it there opens the camera (see `CameraDecoderControlService`). The card is only switchable when a camera exists.
 * Where the camera is aimed and how big the detection circle is are set in the full-screen view that opens from the
 * scope's viewfinder; the size is also here. The camera is only touched in live Settings.
 */
@Component({
  selector: 'app-camera-input-item',
  standalone: true,
  imports: [FormsModule, ItemShellComponent, HelpLinkButtonComponent, StepperComponent],
  templateUrl: './camera-input-item.component.html',
  styles: [':host { display: contents; }'],
})
export class CameraInputItemComponent {
  /** Card look (Settings) or flat look (wizard step) */
  @Input() mode: 'card' | 'embedded' = 'card';

  readonly scope = inject(SETTINGS_SCOPE);
  readonly camera = inject(CameraService);
  private readonly cameraInput = inject(CameraInputService);
  private readonly control = inject(CameraDecoderControlService);
  private readonly confirm = inject(ConfirmService);

  /** Current values from the scope */
  readonly s = this.scope.value;

  readonly sizeMin = CAMERA_SIZE_MIN;
  readonly sizeMax = CAMERA_SIZE_MAX;
  readonly exposureMin = CAMERA_EXPOSURE_LEVEL_MIN;
  readonly exposureMax = CAMERA_EXPOSURE_LEVEL_MAX;

  /** The fixed exposure time of the Manual exposure, in ms, as text */
  exposureText(): string {
    return cameraExposureMs(this.s().cameraInputExposureLevel).toFixed(1);
  }

  /** Names of the cameras are hidden by the browser until the camera permission was given once */
  get namesHidden(): boolean {
    return this.camera.devices().some(d => !d.label);
  }

  /** Handle a string setting change */
  onSettingChange(key: keyof AppSettings, event: Event): void {
    this.scope.update({ [key]: (event.target as HTMLInputElement).value } as Partial<AppSettings>);
  }

  /** Master switch: sets the decoder up (it then appears in the Mode list); switching it off stops it if it is watching */
  async onEnabledChange(checked: boolean): Promise<void> {
    if (!checked && this.scope.isLive) await this.control.deactivate();
    this.scope.update({ cameraInputEnabled: checked });
  }

  /** A new camera takes effect at once when the decoder is watching */
  async onDeviceChange(event: Event): Promise<void> {
    this.scope.update({ cameraInputDeviceId: (event.target as HTMLSelectElement).value });
    if (this.scope.isLive) await this.cameraInput.restart();
  }

  /** Open the camera once (a click, so the browser may ask) to read the cameras' names */
  async showNames(): Promise<void> {
    const track = await this.camera.acquire('camera-names');
    if (track) this.camera.release('camera-names');
    await this.camera.refreshDevices();
  }

  /** Where text decoded by the camera goes: the same single "Decoder output" setting as the Audio Decoder */
  async onPipelineChange(event: Event): Promise<void> {
    const select = event.target as HTMLSelectElement;
    const value = select.value as CwOutputPipeline;
    if (value === 'full') {
      const ok = await this.confirm.ask({
        title: 'Send decoded text to your outputs?',
        message: 'With the full pipeline, the text the decoder reads from the camera (and from the microphone or an audio '
          + 'file) is sent to the WinKeyer, MIDI and Firebase RTDB outputs you have switched on. A light you do not '
          + 'control could make a radio transmit. Choose the full pipeline only if that is what you want.',
        confirmLabel: 'Use full pipeline',
        cancelLabel: 'Keep this device only',
        danger: true,
      });
      if (!ok) {
        select.value = this.s().cwOutputPipeline;
        return;
      }
    }
    this.scope.update({ cwOutputPipeline: value });
  }

  /** Label of a camera in the list */
  deviceLabel(dev: MediaDeviceInfo, index: number): string {
    return dev.label || `Camera ${index + 1}`;
  }
}
