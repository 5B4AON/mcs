/**
 * Morse Code Studio
 */

import { Injectable, effect, untracked } from '@angular/core';
import { KeyerService } from './keyer.service';
import { isMediaPlayPauseKey } from './media-controls.service';
import { SettingsService } from './settings.service';

/**
 * Mic Bias Input: a headset button (or any button that sends the Play/Pause media key) as a straight key.
 *
 * A wired headset with a microphone has a button that shorts the mic line to ground; the phone's
 * audio circuit sees that and Android reports it as the Play/Pause media key. Chrome delivers it to
 * the page as `keydown` on press and `keyup` on release, so the real press time is known. The same
 * works on a desktop with a USB sound card or headset that sends the media key. Resistor-ladder
 * buttons other than the direct short are taken by the system (volume, voice assistant) and never arrive.
 *
 * The listeners run in the capture phase on the window, before anything else on the page sees the
 * key, and call the keyer straight away (it runs the decoder, and with it the sidetone, inside Angular's
 * zone itself, so no extra zone entry is made here).
 */
@Injectable({ providedIn: 'root' })
export class MicBiasInputService {
  private keyIsDown = false;
  private readonly downHandler = (e: KeyboardEvent) => this.onKey(e, true);
  private readonly upHandler = (e: KeyboardEvent) => this.onKey(e, false);
  private readonly blurHandler = () => this.setKey(false);

  constructor(private settings: SettingsService, private keyer: KeyerService) {
    effect(() => {
      const enabled = this.settings.settings().micBiasInputEnabled;
      untracked(() => (enabled ? this.attach() : this.detach()));
    });
  }

  private attach(): void {
    window.addEventListener('keydown', this.downHandler, true);
    window.addEventListener('keyup', this.upHandler, true);
    window.addEventListener('blur', this.blurHandler);
  }

  private detach(): void {
    window.removeEventListener('keydown', this.downHandler, true);
    window.removeEventListener('keyup', this.upHandler, true);
    window.removeEventListener('blur', this.blurHandler);
    this.setKey(false);
  }

  private onKey(e: KeyboardEvent, down: boolean): void {
    if (!isMediaPlayPauseKey(e)) return;
    e.preventDefault();
    if (e.repeat) return;
    // A key-down while the key is already down means its key-up was lost (a busy phone can drop or delay it):
    // release it first and treat this as a fresh press, so the press is not swallowed and nothing stays stuck.
    if (down && this.keyIsDown) this.setKey(false);
    this.setKey(down);
  }

  private setKey(down: boolean): void {
    if (this.keyIsDown === down) return;
    this.keyIsDown = down;
    const s = this.settings.settings();
    this.keyer.straightKeyInput(down, s.micBiasInputSource, true, 'micBiasStraightKey',
      { name: s.micBiasInputName || undefined, color: s.micBiasInputColor || undefined });
  }
}
