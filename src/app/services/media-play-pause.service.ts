/**
 * Morse Code Studio
 */

import { Injectable, NgZone, computed, effect, inject, signal, untracked } from '@angular/core';
import { Subject } from 'rxjs';
import { AudioFileService } from './audio-file.service';
import { AudioOutputService } from './audio-output.service';
import { MorseEncoderService } from './morse-encoder.service';
import { PracticeService } from './practice.service';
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
 * sound is doing: with the sound playing a press arrives as `pause` in one press, with it paused as `play`
 * in two (4 of 6 presses reported at best; forcing the sound back to "playing" after each press reported
 * every second press). On Android and desktop the sound therefore mirrors what the app is doing (playing
 * while busy, paused while idle, `alignToApp()`), so stopping is one press and starting two and the pattern
 * never swaps. iPhone reports every press when the session is kept playing, so it keeps that behaviour.
 */
@Injectable({ providedIn: 'root' })
export class MediaPlayPauseService {
  /** One event per Play/Pause press. */
  readonly pressed$ = new Subject<void>();
  /** True while this setting is on but the Mic Bias Input has the key. */
  readonly overridden = signal(false);

  private readonly practice = inject(PracticeService);
  private readonly encoder = inject(MorseEncoderService);
  private readonly audioFile = inject(AudioFileService);
  private readonly audioOut = inject(AudioOutputService);

  /**
   * True while the app is doing what a press would stop: Copy practice playing, the encoder sending or an audio
   * file playing. The silent sound mirrors it (see `alignToApp()`).
   */
  private readonly busy = computed(() =>
    this.practice.state() === 'playing' || this.encoder.isSending() || this.audioFile.playing());

  private readonly keyHandler = (e: KeyboardEvent) => this.onKey(e);
  /** A browser starts media only after a user gesture, so a start that was refused is retried on the next one. */
  private readonly gestureHandler = () => this.startLoop();
  /** Coming back to the screen ends a yield; on iPhone leaving it releases the session (see `held()`). */
  private readonly visibilityHandler = () => {
    if (document.visibilityState === 'visible' && this.yielded) {
      this.yielded = false;
      this.audioOut.reclaimAudio();
    }
    this.sync();
  };
  /** After a yield, the next tap or key press in the app takes the session back. */
  private readonly wakeHandler = () => {
    document.removeEventListener('pointerdown', this.wakeHandler, true);
    document.removeEventListener('keydown', this.wakeHandler, true);
    this.yielded = false;
    this.audioOut.reclaimAudio();
    this.sync();
  };
  /** The page is going away or being frozen: its visibility may still read "visible", so release regardless. */
  private readonly leaveHandler = () => this.sync(true);
  private active = false;
  /** True after another app took the audio: the app lets go until the user comes back (see `yieldToOtherApp()`). */
  private yielded = false;
  /** When this service last paused the silent sound itself, to tell its own pauses from the system's. */
  private selfPause = 0;
  private lastSource: 'key' | 'mediaSession' | null = null;
  private lastAt = 0;
  private loopEl: HTMLAudioElement | null = null;
  private loopUrl: string | null = null;

  constructor(private settings: SettingsService, private zone: NgZone) {
    effect(() => {
      const busy = this.busy();
      untracked(() => this.alignToApp(busy));
    });
    effect(() => {
      const s = this.settings.settings();
      this.overridden.set(s.mediaPlayPauseEnabled && s.micBiasInputEnabled);
      const active = s.mediaPlayPauseEnabled && !s.micBiasInputEnabled;
      untracked(() => {
        this.active = active;
        window.removeEventListener('keydown', this.keyHandler, true);
        if (active) window.addEventListener('keydown', this.keyHandler, true);
        document.removeEventListener('visibilitychange', this.visibilityHandler);
        window.removeEventListener('pageshow', this.visibilityHandler);
        window.removeEventListener('pagehide', this.leaveHandler);
        document.removeEventListener('freeze', this.leaveHandler);
        if (active) {
          document.addEventListener('visibilitychange', this.visibilityHandler);
          window.addEventListener('pageshow', this.visibilityHandler);
          window.addEventListener('pagehide', this.leaveHandler);
          document.addEventListener('freeze', this.leaveHandler);
        }
        this.sync();
      });
    });
  }

  /**
   * Whether the media session and the silent sound should exist now: the setting is on and the app has not yielded
   * to another app. On iPhone the app must also be on screen (see `sync()`).
   */
  private held(): boolean {
    return this.active && !this.yielded && (!IOS_LIKE || document.visibilityState === 'visible');
  }

  /**
   * Creates or releases the media session and the silent sound. On iPhone they exist only while the app is on
   * screen: a page that stays in the background with a playing sound keeps the phone's audio session (the installed
   * app is only suspended when it is left, not closed), so when another app such as Spotify started, the system
   * interrupted the silent sound and the page took the session back, which cut that app's music. Elsewhere the
   * app stays alive in the background (a locked screen keeps answering the headset) and lets go by itself when
   * another app takes the audio (`yieldToOtherApp()`). `leaving` is true for `pagehide` and `freeze`, when the
   * page can still report itself as visible.
   */
  private sync(leaving = false): void {
    const hold = !(leaving && IOS_LIKE) && this.held();
    this.setSessionHandlers(hold);
    if (!hold) this.stopLoop();
    else if (!this.loopEl) this.startLoop();
  }

  private onKey(e: KeyboardEvent): void {
    if (!isMediaPlayPauseKey(e)) return;
    e.preventDefault();
    if (!e.repeat) this.zone.run(() => this.accept('key'));
  }

  private onSessionAction(): void {
    this.zone.run(() => this.accept('mediaSession'));
    const el = this.loopEl;
    if (!el || !this.held()) return;
    if (IOS_LIKE) {
      // iPhone reports every press when the session is kept playing
      this.keepPlaying(el);
      return;
    }
    // Elsewhere the sound mirrors what the app is doing (the app has just handled this press), not the last press
    setTimeout(() => this.alignToApp(this.busy()), 50);
  }

  /**
   * Chrome for Android delivers a `pause` (sound playing) in one press and a `play` (sound paused) only in two, so
   * which action a press arrives as must always mean the same thing. The sound plays while the app is busy and
   * stays paused while it is idle: stopping then takes one press and starting two, and the pattern cannot swap
   * when the app changes state without a press (a practice round that ends by itself used to do that, because the
   * sound alternated with the presses instead).
   */
  private alignToApp(busy: boolean): void {
    const el = this.loopEl;
    if (IOS_LIKE || !el || !this.held() || el.paused !== busy) return;
    if (busy) void el.play().catch(() => {});
    else {
      this.selfPause = performance.now();
      el.pause();
    }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = busy ? 'playing' : 'paused';
  }

  private keepPlaying(el: HTMLAudioElement): void {
    const resume = () => {
      if (this.loopEl !== el || !this.held()) return;
      if (el.paused) void el.play().catch(() => {});
      navigator.mediaSession.playbackState = 'playing';
    };
    resume();
    setTimeout(resume, 100);
  }

  /**
   * Another app (Spotify, a call, ...) took the audio: stop everything this app is playing (at once, a character
   * that was sounding plays again from its start on resume), release the silent sound and the media session so that
   * app gets the headset buttons, and stay quiet until the user taps or presses a key in the app or comes back to it.
   */
  private yieldToOtherApp(): void {
    this.yielded = true;
    this.practice.pause();
    if (this.encoder.isSending()) this.encoder.toggleTx();
    if (this.audioFile.playing()) this.audioFile.pause();
    this.audioOut.yieldAudio();
    this.sync();
    document.addEventListener('pointerdown', this.wakeHandler, true);
    document.addEventListener('keydown', this.wakeHandler, true);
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
      // A pause this service did not make means the system gave the audio to another app (iPhone releases on leaving instead)
      el.addEventListener('pause', () => {
        if (this.loopEl !== el || IOS_LIKE || performance.now() - this.selfPause < 400) return;
        this.zone.run(() => this.yieldToOtherApp());
      });
    }
    const el = this.loopEl;
    el.play().then(() => {
      // The page may have been left while the browser was starting the sound
      if (this.loopEl !== el || !this.held()) {
        if (this.loopEl === el) this.stopLoop();
        return;
      }
      document.removeEventListener('pointerdown', this.gestureHandler, true);
      document.removeEventListener('keydown', this.gestureHandler, true);
      navigator.mediaSession.metadata = new MediaMetadata({ title: 'Morse Code Studio' });
      navigator.mediaSession.playbackState = 'playing';
      // The session exists now; an idle app leaves the sound paused (a moment later, so the session is registered first)
      setTimeout(() => { if (this.loopEl === el) this.alignToApp(this.busy()); }, 600);
    }).catch(() => {
      if (this.loopEl !== el || !this.held()) return;
      document.addEventListener('pointerdown', this.gestureHandler, true);
      document.addEventListener('keydown', this.gestureHandler, true);
    });
  }

  private stopLoop(): void {
    document.removeEventListener('pointerdown', this.gestureHandler, true);
    document.removeEventListener('keydown', this.gestureHandler, true);
    const el = this.loopEl;
    if (!el) return;
    this.loopEl = null;
    // Dropping the source alone leaves the element loaded, and the browser keeps its media widget and session
    el.pause();
    el.removeAttribute('src');
    el.load();
    if (this.loopUrl) URL.revokeObjectURL(this.loopUrl);
    this.loopUrl = null;
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
      navigator.mediaSession.metadata = null;
    }
  }
}
