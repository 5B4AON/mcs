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

/** iPhone and iPad (capability check, never the user agent, as in `ViewportService`). */
const IOS_LIKE = typeof CSS !== 'undefined' && CSS.supports('-webkit-touch-callout', 'none');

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
 * looped while the setting is on and the app is on screen. A Bluetooth headset alternates between
 * `pause` and `play`, and Chrome for Android drops the press that does not match what it believes the
 * sound is doing. Following the headset like a player (pause pauses the sound, play resumes it) was the
 * best of the strategies tried there: a pause takes one press, a play two (4 of 6 presses reported);
 * forcing the sound back to "playing" after each press reported every second press. iPhone reports every
 * press when the session is kept playing, so it keeps that behaviour.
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
  /** Leaving the screen gives the audio session back at once (see `sync()`). */
  private readonly visibilityHandler = () => this.sync();
  private active = false;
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
        this.active = active;
        window.removeEventListener('keydown', this.keyHandler, true);
        if (active) window.addEventListener('keydown', this.keyHandler, true);
        document.removeEventListener('visibilitychange', this.visibilityHandler);
        window.removeEventListener('pagehide', this.visibilityHandler);
        if (active) {
          document.addEventListener('visibilitychange', this.visibilityHandler);
          window.addEventListener('pagehide', this.visibilityHandler);
        }
        this.sync();
      });
    });
  }

  /**
   * The media session and the silent sound exist only while the setting is on AND the app is on screen.
   * A page that stays in the background with a playing sound keeps the phone's audio session (on iPhone the
   * installed app is only suspended when it is left, not closed), so when another app such as Spotify started,
   * the system interrupted the silent sound and the page took the session back, which cut that app's music.
   * Headset buttons only act on the screen shown, so nothing is lost by letting go while hidden.
   */
  private sync(): void {
    const hold = this.active && document.visibilityState === 'visible';
    this.setSessionHandlers(hold);
    if (hold) this.startLoop();
    else this.stopLoop();
  }

  private onKey(e: KeyboardEvent): void {
    if (!isMediaPlayPauseKey(e)) return;
    e.preventDefault();
    if (!e.repeat) this.zone.run(() => this.accept('key'));
  }

  private onSessionAction(action: 'play' | 'pause'): void {
    this.zone.run(() => this.accept('mediaSession'));
    const el = this.loopEl;
    if (!el || document.visibilityState !== 'visible') return;
    if (IOS_LIKE) {
      // iPhone reports every press when the session is kept playing
      this.keepPlaying(el);
      return;
    }
    // Elsewhere follow the headset like a player: it alternates pause and play, and answering with the matching
    // state loses fewer presses (pause then play arrive 2 times in 3) than forcing "playing" (every second press)
    const pause = action === 'pause';
    if (pause) el.pause();
    else void el.play().catch(() => {});
    navigator.mediaSession.playbackState = pause ? 'paused' : 'playing';
  }

  private keepPlaying(el: HTMLAudioElement): void {
    const resume = () => {
      if (this.loopEl !== el || document.visibilityState !== 'visible') return;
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
        navigator.mediaSession.setActionHandler(action, on ? () => this.onSessionAction(action) : null);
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
      // The page may have been left while the browser was starting the sound
      if (this.loopEl !== el || document.visibilityState !== 'visible') {
        if (this.loopEl === el) this.stopLoop();
        return;
      }
      document.removeEventListener('pointerdown', this.gestureHandler, true);
      document.removeEventListener('keydown', this.gestureHandler, true);
      navigator.mediaSession.metadata = new MediaMetadata({ title: 'Morse Code Studio' });
      navigator.mediaSession.playbackState = 'playing';
    }).catch(() => {
      if (this.loopEl !== el || document.visibilityState !== 'visible') return;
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
