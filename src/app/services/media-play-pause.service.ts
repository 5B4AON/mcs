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

/** Presses from two sources closer together than this are one physical press (whichever came first counts). */
const SAME_PRESS_MS = 400;

/** Twenty seconds of 16-bit mono silence as a WAV file (browsers ignore media of a few seconds for headset buttons); looped, it makes the page count as playing media. */
function silentWavUrl(): string {
  const rate = 8000;
  const bytes = rate * 2 * 20;
  const buf = new ArrayBuffer(44 + bytes);
  const v = new DataView(buf);
  const text = (at: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(at + i, t.charCodeAt(i)); };
  text(0, 'RIFF'); v.setUint32(4, 36 + bytes, true); text(8, 'WAVE');
  text(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  text(36, 'data'); v.setUint32(40, bytes, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

/**
 * Turns the Play/Pause key into one `pressed$` event while the Media Play/Pause setting is on.
 * What the press does is decided by `AppComponent`, which treats it like Enter / the Play/Pause
 * button on the screen shown. The same key is the Mic Bias Input's straight key, so when both
 * settings are on (a loaded preset can do that) the Mic Bias Input wins and this stays quiet:
 * no key listener, no media session handlers and no silent sound are installed then.
 *
 * Two sources are listened to: the `keydown` of the media key (wired headsets, USB sound cards,
 * keyboards), and the Media Session `play` / `pause` actions (what a Bluetooth headset button
 * arrives as, with no key event at all). Both count as a press; when a device sends both for one
 * press, the first one wins and the other, arriving within `SAME_PRESS_MS`, is ignored.
 *
 * Browsers hand headset buttons to a page only while it is playing media, so a silent sound is
 * looped while the setting is on, and put back to "playing" after every press so the next press
 * still counts as a `pause`. A Bluetooth headset alternates between `pause` and `play`, and the
 * browser drops the `play` that arrives while it believes the sound is playing, so with such a
 * headset about every second press is reported (tested on Chrome for Android with a Bluetooth
 * headset: 3 of 6 presses; strategies that pause or flip the sound did no better overall).
 */
@Injectable({ providedIn: 'root' })
export class MediaPlayPauseService {
  /** One event per Play/Pause press. */
  readonly pressed$ = new Subject<void>();
  /** True while this setting is on but the Mic Bias Input has the key. */
  readonly overridden = signal(false);

  private readonly keyHandler = (e: KeyboardEvent) => this.onKey(e);
  /** A browser starts media only after a user gesture, so a start that was refused is retried on the next one. */
  private readonly gestureHandler = () => this.startLoop();
  private lastSource: 'key' | 'mediaSession' | null = null;
  private lastAt = 0;
  private loopEl: HTMLAudioElement | null = null;
  private loopUrl: string | null = null;

  constructor(private settings: SettingsService, private zone: NgZone) {
    effect(() => {
      const s = this.settings.settings();
      this.overridden.set(s.mediaPlayPauseEnabled && s.micBiasInputEnabled);
      const active = s.mediaPlayPauseEnabled && !s.micBiasInputEnabled;
      untracked(() => {
        window.removeEventListener('keydown', this.keyHandler, true);
        if (active) window.addEventListener('keydown', this.keyHandler, true);
        this.setSessionHandlers(active);
        if (active) this.startLoop();
        else this.stopLoop();
      });
    });
  }

  private onKey(e: KeyboardEvent): void {
    if (!isMediaPlayPauseKey(e)) return;
    e.preventDefault();
    if (!e.repeat) this.zone.run(() => this.accept('key'));
  }

  private onSessionAction(): void {
    this.zone.run(() => this.accept('mediaSession'));
    // The next headset press must find the session playing, so it arrives as a "pause" again
    const el = this.loopEl;
    if (el) this.keepPlaying(el);
  }

  private keepPlaying(el: HTMLAudioElement): void {
    const resume = () => {
      if (this.loopEl !== el) return;
      if (el.paused) void el.play().catch(() => {});
      navigator.mediaSession.playbackState = 'playing';
    };
    resume();
    setTimeout(resume, 100);
  }

  private accept(source: 'key' | 'mediaSession'): void {
    const now = performance.now();
    if (this.lastSource && source !== this.lastSource && now - this.lastAt < SAME_PRESS_MS) return;
    this.lastSource = source;
    this.lastAt = now;
    this.pressed$.next();
  }

  private setSessionHandlers(on: boolean): void {
    if (!('mediaSession' in navigator)) return;
    for (const action of ['play', 'pause'] as const) {
      try {
        navigator.mediaSession.setActionHandler(action, on ? () => this.onSessionAction() : null);
      } catch { /* the action is not supported by this browser */ }
    }
  }

  private startLoop(): void {
    if (!('mediaSession' in navigator)) return;
    if (!this.loopEl) {
      this.loopUrl = silentWavUrl();
      const el = new Audio(this.loopUrl);
      el.loop = true;
      this.loopEl = el;
    }
    const el = this.loopEl;
    el.play().then(() => {
      document.removeEventListener('pointerdown', this.gestureHandler, true);
      document.removeEventListener('keydown', this.gestureHandler, true);
      navigator.mediaSession.metadata = new MediaMetadata({ title: 'Morse Code Studio' });
      navigator.mediaSession.playbackState = 'playing';
    }).catch(() => {
      if (this.loopEl !== el) return;
      document.addEventListener('pointerdown', this.gestureHandler, true);
      document.addEventListener('keydown', this.gestureHandler, true);
    });
  }

  private stopLoop(): void {
    document.removeEventListener('pointerdown', this.gestureHandler, true);
    document.removeEventListener('keydown', this.gestureHandler, true);
    if (!this.loopEl) return;
    this.loopEl.pause();
    this.loopEl.removeAttribute('src');
    this.loopEl = null;
    if (this.loopUrl) URL.revokeObjectURL(this.loopUrl);
    this.loopUrl = null;
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    }
  }
}
