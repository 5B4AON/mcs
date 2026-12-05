/**
 * Morse Code Studio
 */

import { Injectable, inject } from '@angular/core';
import { CameraInputService } from './camera-input.service';
import { CameraService } from './camera.service';
import { ClearService } from './clear.service';
import { ConfirmService } from './confirm.service';
import { cameraDecoderOn, cwDecoderOn } from './cw-decoder-state';
import { erasingProsigns, joinPhrases } from './prosign-erase';
import { isMobileDevice } from './settings-common';
import { SettingsService } from './settings.service';
import { WakeLockService } from './wake-lock.service';

/**
 * Starts and stops the camera decoder when the user picks it in (or leaves it through) the main screen's Mode
 * list, like `CwDecoderControlService` does for the CW tone decoder. Setting it up in Settings only lists it in
 * the Mode list; the camera is opened only once it is chosen (a click, so the browser's camera question follows
 * a user action). Choosing it asks about prosigns that erase text and, on a phone, about keeping the screen on
 * (the camera stops when the screen sleeps). The typing mode is not changed, except that a practice mode is left.
 */
@Injectable({ providedIn: 'root' })
export class CameraDecoderControlService {
  private readonly settings = inject(SettingsService);
  private readonly confirm = inject(ConfirmService);
  private readonly cameraInput = inject(CameraInputService);
  private readonly camera = inject(CameraService);
  private readonly clear = inject(ClearService);
  private readonly wakeLock = inject(WakeLockService);

  /**
   * Choose the camera decoder. Returns false when the user declined a question or the camera could not start.
   * `askKeepScreen: false` skips the screen question for a caller that has already asked it (the light guide).
   */
  async activate(options: { askKeepScreen?: boolean } = {}): Promise<boolean> {
    const s = this.settings.settings();
    if (!s.cameraInputEnabled || cameraDecoderOn(s)) return false;

    const erasing = erasingProsigns(s);
    if (erasing.length) {
      const proceed = await this.confirm.ask({
        title: 'Prosigns can erase decoded text',
        message: `Your prosign actions are set so that ${joinPhrases(erasing)}. The decoder decodes what it sees, so if those `
          + 'prosigns are received (or misread in noise), decoded text will be erased from the screen and from the text Save keeps. '
          + 'You can change this in Settings → Other → Prosign Actions.',
        confirmLabel: 'Turn decoder on',
        cancelLabel: 'Not now',
        danger: true,
      });
      if (!proceed) return false;
    }

    if (options.askKeepScreen !== false && this.wakeLock.supported && !this.settings.settings().wakeLockEnabled && isMobileDevice()) {
      const keepOn = await this.confirm.ask({
        title: 'Keep the screen on?',
        message: 'The camera decoder watches through the camera. When the screen dims or locks, a phone or tablet '
          + 'usually pauses the page and the camera, so decoding would stop. Keep the screen on while the app is open? '
          + 'You can change this in Settings → Other → Screen Settings.',
        confirmLabel: 'Keep screen on',
        cancelLabel: 'Not now',
      });
      if (keepOn) {
        this.settings.updateAndPersist({ wakeLockEnabled: true });
        void this.wakeLock.onSettingChanged(true);
      }
    }

    const mode = this.settings.settings().encoderMode;
    if (mode === 'practice' || mode === 'send-practice') {
      this.clear.clearInput();
      this.settings.updateAndPersist({ cameraDecoderActive: true, encoderMode: 'enter' });
    } else {
      this.settings.updateAndPersist({ cameraDecoderActive: true });
    }
    if (await this.cameraInput.start()) return true;
    // The camera did not open (refused, in use): say why and go back
    this.settings.updateAndPersist({ cameraDecoderActive: false });
    await this.confirm.ask({
      title: 'The camera could not start',
      message: this.cameraInput.error() || 'The camera could not be opened.',
      confirmLabel: 'OK',
      singleAction: true,
    });
    return false;
  }

  /** Stop watching; the decoder stays set up in Settings. Then offers to stop keeping the screen on (phones and tablets). */
  async deactivate(offerScreen = true): Promise<void> {
    if (!cameraDecoderOn(this.settings.settings())) return;
    this.settings.updateAndPersist({ cameraDecoderActive: false });
    await this.cameraInput.stop();
    if (offerScreen) await this.offerScreenOff();
  }

  /**
   * After the camera decoder has stopped: on a phone or tablet with Keep screen on, ask whether to stop keeping the
   * screen on. Not asked while a decoder listens or watches again or while a relay connection is on.
   */
  async offerScreenOff(): Promise<void> {
    const s = this.settings.settings();
    if (!this.wakeLock.supported || !s.wakeLockEnabled || !isMobileDevice()) return;
    if (cameraDecoderOn(s) || cwDecoderOn(s) || s.rtdbInputEnabled || s.rtdbOutputEnabled) return;
    const release = await this.confirm.ask({
      title: 'Stop keeping the screen on?',
      message: 'The screen was kept on so the camera decoder could keep watching. The decoder has stopped, so the screen can '
        + 'sleep again and save battery. Turn off Keep screen on? '
        + 'You can also change it later in Settings → Other → Screen Settings.',
      confirmLabel: 'Turn off',
      cancelLabel: 'Keep it on',
    });
    if (release && this.settings.settings().wakeLockEnabled) {
      this.settings.updateAndPersist({ wakeLockEnabled: false });
      void this.wakeLock.onSettingChanged(false);
    }
  }

  /** The camera permission is already given, so the camera can open without a question (after a reload) */
  permissionGranted(): Promise<boolean> {
    return this.camera.permissionGranted();
  }
}
