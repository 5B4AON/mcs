/**
 * Morse Code Studio
 */

import { Injectable, NgZone, effect, signal, untracked } from '@angular/core';
import { Subject } from 'rxjs';
import { SettingsService } from './settings.service';

/**
 * True for the Play/Pause media key: what a wired headset button (the mic line shorted to ground),
 * a USB sound card button or a keyboard's media key arrives as in the browser.
 */
export function isMediaPlayPauseKey(e: KeyboardEvent): boolean {
  return e.key === 'MediaPlayPause' || e.key === 'MediaPlay' || e.key === 'MediaPause'
    || e.code === 'MediaPlayPause' || e.keyCode === 179;
}

/**
 * Turns the Play/Pause key into one `pressed$` event while the Media Play/Pause setting is on.
 * What the press does is decided by `AppComponent`, which treats it like Enter / the Play/Pause
 * button on the screen shown. The same key is the Mic Bias Input's straight key, so when both
 * settings are on (a loaded preset can do that) the Mic Bias Input wins and this stays quiet.
 */
@Injectable({ providedIn: 'root' })
export class MediaPlayPauseService {
  /** One event per Play/Pause press. */
  readonly pressed$ = new Subject<void>();
  /** True while this setting is on but the Mic Bias Input has the key. */
  readonly overridden = signal(false);

  private readonly keyHandler = (e: KeyboardEvent) => this.onKey(e);

  constructor(private settings: SettingsService, private zone: NgZone) {
    effect(() => {
      const s = this.settings.settings();
      this.overridden.set(s.mediaPlayPauseEnabled && s.micBiasInputEnabled);
      const active = s.mediaPlayPauseEnabled && !s.micBiasInputEnabled;
      untracked(() => {
        window.removeEventListener('keydown', this.keyHandler, true);
        if (active) window.addEventListener('keydown', this.keyHandler, true);
      });
    });
  }

  private onKey(e: KeyboardEvent): void {
    if (!isMediaPlayPauseKey(e)) return;
    e.preventDefault();
    if (!e.repeat) this.zone.run(() => this.pressed$.next());
  }
}
