/**
 * Morse Code Studio
 */

import { Injectable, NgZone, effect, signal, untracked } from '@angular/core';
import { Subject } from 'rxjs';
import { CameraService } from './camera.service';
import { cameraDecoderOn } from './cw-decoder-state';
import { CwDecodeEvent, CwKeyEvent, CwScopeBuffer, CwStatus } from './cw-input.service';
import { cwLightWorkerSource } from './cw-detect-worker';
import { FlashlightOutputService } from './flashlight-output.service';
import { cameraExposureMs } from '../components/settings-items/camera-input/camera-input-item.model';
import { SettingsService } from './settings.service';
import { loadWorkletSource } from './worklet-module';

/** Pixels per side of the grid the detection circle is averaged from */
const ROI_SIZE = 24;

/** How long after the app's own flashlight went out the camera still ignores the picture (ms) */
const FLASH_ECHO_MS = 250;

/** Short status line: "Watching for a light signal… · 30 fps" or "Decoding · 15 WPM · 18 dB" */
export function cameraStatusText(st: CwStatus | null, fps: number, error: string): string {
  if (error) return error;
  if (!st) return 'Starting the camera…';
  if (st.gate === 'closed') return `Watching for a light signal…${fps ? ` · ${fps} fps` : ''}`;
  return `Decoding · ${st.wpm} WPM · ${Math.max(0, Math.round(st.snrDb))} dB`;
}

/**
 * Video Decoder Service — reads Morse from a blinking light seen by the camera.
 *
 * Every video frame, the mean luma of the detection circle (the crosshair circle in the middle of the picture) is
 * handed, with the frame's capture time, to the CW detector running in light mode in a Web Worker (`public/cw-detect-processor.js`, `cwLightWorkerSource`).
 * That is the same levels, keying, speed fit, squelch gate and first-letter recovery as for audio, without the tone
 * search: see the processor's header. It reports on the same kinds of streams as `CwInputService`
 * (`keyEvent$`, `decode$`, `status`, `scope`).
 *
 * The camera frame rate (usually 30 fps) is the limit: a dit must last a few frames, which is about 20 WPM at best.
 * The camera is opened through the shared `CameraService` and given back when the decoder stops.
 */
@Injectable({ providedIn: 'root' })
export class CameraInputService {
  private static readonly OWNER = 'camera-input';

  readonly keyEvent$ = new Subject<CwKeyEvent>();
  readonly decode$ = new Subject<CwDecodeEvent>();

  /** Detector state for the status line; null while it is not running */
  readonly status = signal<CwStatus | null>(null);

  /** Scope data (no change detection) */
  readonly scope = new CwScopeBuffer();

  /** The camera is open and frames reach the detector */
  readonly running = signal(false);

  /** Frames per second reaching the detector */
  readonly fps = signal(0);


  /** The short fixed exposure is in use (ms), else 0: the viewfinders brighten the picture by the exposure ratio */
  readonly fastExposureMs = signal(0);

  /** What the camera delivers (picture size, frame rate, exposure), for the full-screen view */
  readonly info = signal('');

  /** Why the camera could not start (empty = fine) */
  readonly error = signal('');

  private worker: Worker | null = null;
  private frameHandle = 0;
  private cancelFrame: (() => void) | null = null;
  private frameVideo: HTMLVideoElement | null = null;
  private watchdog: ReturnType<typeof setInterval> | null = null;
  private keyIsDown = false;
  private starting = false;

  private readonly roiCanvas = document.createElement('canvas');
  private readonly roiCtx: CanvasRenderingContext2D | null;
  /** Pixels of the sampling grid inside the circle */
  private readonly mask: number[] = [];

  private useCapture: boolean | null = null;
  private lastClean = 0;
  private frames = 0;
  private fpsAt = 0;
  /** The next frame's level is the new background: the circle was resized or the zoom changed */
  private pendingRebase = false;

  constructor(
    private settings: SettingsService,
    private zone: NgZone,
    private camera: CameraService,
    private flashlight: FlashlightOutputService,
  ) {
    this.roiCanvas.width = this.roiCanvas.height = ROI_SIZE;
    this.roiCtx = this.roiCanvas.getContext('2d', { willReadFrequently: true });
    const c = (ROI_SIZE - 1) / 2;
    for (let y = 0; y < ROI_SIZE; y++) {
      for (let x = 0; x < ROI_SIZE; x++) {
        if ((x - c) * (x - c) + (y - c) * (y - c) <= (ROI_SIZE / 2) * (ROI_SIZE / 2)) this.mask.push(y * ROI_SIZE + x);
      }
    }

    // A new exposure changes the picture's level
    effect(() => {
      void this.settings.settings().cameraInputExposure;
      void this.settings.settings().cameraInputExposureLevel;
      untracked(() => { if (this.running()) void this.applyExposure(); });
    });

    // A new zoom changes what the circle covers, so its level is the new background
    effect(() => {
      const zoom = this.settings.settings().cameraInputZoom;
      untracked(() => {
        this.pendingRebase = true;
        if (this.running()) void this.camera.setZoom(zoom);
      });
    });
    // A new circle size changes what is averaged, so its level is the new background
    effect(() => {
      void this.settings.settings().cameraInputSize;
      untracked(() => { this.pendingRebase = true; });
    });
  }

  /** The camera is being opened */
  get isStarting(): boolean {
    return this.starting;
  }

  /** Open the camera and start decoding. Resolves true when it is running. */
  async start(): Promise<boolean> {
    if (this.running()) return true;
    if (this.starting) return false;
    const s = this.settings.settings();
    if (!cameraDecoderOn(s)) return false;
    if (s.encoderMode === 'practice' || s.encoderMode === 'send-practice') return false;
    this.starting = true;
    this.error.set('');
    try {
      const track = await this.camera.acquire(CameraInputService.OWNER, s.cameraInputDeviceId);
      if (!track) {
        this.error.set(this.cameraMessage());
        return false;
      }
      const src = await loadWorkletSource('cw-detect-processor.js');
      if (!src) {
        this.camera.release(CameraInputService.OWNER);
        this.error.set('The decoder could not be loaded.');
        return false;
      }
      const url = URL.createObjectURL(new Blob([cwLightWorkerSource(src)], { type: 'text/javascript' }));
      try {
        this.worker = this.zone.runOutsideAngular(() => {
          const w = new Worker(url);
          w.onmessage = (e) => this.onMessage(e.data);
          w.onerror = () => this.zone.run(() => this.error.set('The Video Decoder stopped working.'));
          return w;
        });
      } finally {
        URL.revokeObjectURL(url);
      }
      this.worker?.postMessage({ wpm: this.settings.settings().rxDecoderWpm });
      await this.camera.setZoom(this.settings.settings().cameraInputZoom);
      await this.applyExposure();
      this.useCapture = null;
      this.frames = 0;
      this.fpsAt = performance.now();
      this.running.set(true);
      this.zone.runOutsideAngular(() => {
        this.scheduleFrame();
        // The camera can be opened again by another user (the flashlight trying another lens): the frames then come from a new video
        this.watchdog = setInterval(() => {
          if (this.running() && this.camera.videoElement !== this.frameVideo) {
            this.cancelFrame?.();
            this.scheduleFrame();
          }
        }, 1000);
      });
      return true;
    } finally {
      this.starting = false;
    }
  }

  /** Stop decoding and give the camera back */
  async stop(): Promise<void> {
    const wasRunning = this.running();
    this.running.set(false);
    this.cancelFrame?.();
    this.cancelFrame = null;
    if (this.watchdog) { clearInterval(this.watchdog); this.watchdog = null; }
    this.frameVideo = null;
    if (this.keyIsDown) {
      this.keyIsDown = false;
      this.zone.run(() => this.keyEvent$.next({ down: false, time: performance.now() }));
    }
    if (wasRunning) this.zone.run(() => this.decode$.next({ type: 'pattern', pattern: '', unitMs: 0 }));
    this.worker?.terminate();
    this.worker = null;
    this.camera.release(CameraInputService.OWNER);
    this.status.set(null);
    this.scope.clear();
    this.fps.set(0);
    this.info.set('');
    this.fastExposureMs.set(0);
  }

  /**
   * Manual (stored as `fast`): a fixed exposure time (4 ms at level 0, moved by `cameraInputExposureLevel`, where the
   * camera has a manual exposure), so a blinking light's edges are not smeared over a frame and the camera's automatic
   * exposure does not follow the light. The full-screen view shows this exposure as it is, so it can be adjusted there.
   * Auto: the camera decides.
   * Cameras that cannot do it keep their own exposure. `info` tells what the camera ended up with.
   */
  private async applyExposure(): Promise<void> {
    const track = this.camera.track;
    if (!track) return;
    const caps = (track.getCapabilities?.() ?? {}) as MediaTrackCapabilities & {
      exposureMode?: string[]; exposureTime?: { min: number; max: number };
    };
    const modes = caps.exposureMode ?? [];
    this.fastExposureMs.set(0);
    try {
      if (this.settings.settings().cameraInputExposure === 'fast' && modes.includes('manual') && caps.exposureTime) {
        // The unit is 100 µs in Chrome: 40 is 4 ms
        const wanted = cameraExposureMs(this.settings.settings().cameraInputExposureLevel) * 10;
        const time = Math.max(caps.exposureTime.min, Math.min(caps.exposureTime.max, Math.round(wanted)));
        await track.applyConstraints({ advanced: [{ exposureMode: 'manual', exposureTime: time } as MediaTrackConstraintSet] });
        this.fastExposureMs.set(time / 10);
      } else if (modes.includes('continuous')) {
        await track.applyConstraints({ advanced: [{ exposureMode: 'continuous' } as MediaTrackConstraintSet] });
      }
    } catch { /* the camera keeps its exposure */ }
    this.pendingRebase = true;
    const st = track.getSettings() as MediaTrackSettings & { exposureMode?: string; exposureTime?: number };
    const exposure = st.exposureMode === 'manual' ? `exposure ${((st.exposureTime ?? 0) / 10).toFixed(1)} ms`
      : modes.length ? 'exposure auto' : 'exposure not adjustable';
    this.info.set(`${st.width ?? '?'}×${st.height ?? '?'} · ${st.frameRate ? Math.round(st.frameRate) + ' fps asked' : ''} · ${exposure}`);
  }

  /** A new camera takes effect: stop and start again when it is running */
  async restart(): Promise<void> {
    if (!this.running()) return;
    await this.stop();
    await this.start();
  }

  private cameraMessage(): string {
    switch (this.camera.error()) {
      case 'denied': return 'Camera access was refused. Allow the camera for this site in the browser.';
      case 'busy': return 'The camera is in use by another app.';
      case 'unsupported': return 'This browser cannot open the camera.';
      default: return 'The camera could not be opened.';
    }
  }

  private scheduleFrame(): void {
    const video = this.camera.videoElement;
    if (!this.running() || !video) return;
    this.frameVideo = video;
    if (typeof video.requestVideoFrameCallback === 'function') {
      const id = video.requestVideoFrameCallback((now, meta) => {
        this.onFrame(video, now, meta as { captureTime?: number });
        this.scheduleFrame();
      });
      this.cancelFrame = () => video.cancelVideoFrameCallback?.(id);
    } else {
      this.frameHandle = requestAnimationFrame((now) => {
        this.onFrame(video, now, {});
        this.scheduleFrame();
      });
      this.cancelFrame = () => cancelAnimationFrame(this.frameHandle);
    }
  }

  private onFrame(video: HTMLVideoElement, now: number, meta: { captureTime?: number }): void {
    const worker = this.worker;
    const rctx = this.roiCtx;
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!worker || !rctx || video.readyState < 2 || !vw || !vh) return;
    const s = this.settings.settings();
    const side = Math.min(vw, vh);
    const zoom = this.camera.digitalZoom();
    const d = Math.max(4, (s.cameraInputSize / 100) * side / zoom);
    rctx.drawImage(video, (vw - d) / 2, (vh - d) / 2, d, d, 0, 0, ROI_SIZE, ROI_SIZE);
    const data = rctx.getImageData(0, 0, ROI_SIZE, ROI_SIZE).data;
    let sum = 0;
    for (const i of this.mask) sum += 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    let v = sum / (this.mask.length * 255);

    // The app's own flash lights the scene: hold the picture value from before it
    if (this.flashlight.recentlyLit(FLASH_ECHO_MS)) v = this.lastClean || v;
    else this.lastClean = v;

    if (this.useCapture === null) this.useCapture = typeof meta.captureTime === 'number' && meta.captureTime > 0;
    const t = this.useCapture ? (meta.captureTime as number) : now;
    worker.postMessage({ __frame: true, t, v, rebase: this.pendingRebase });
    this.pendingRebase = false;

    this.frames++;
    if (now - this.fpsAt >= 1000) {
      const fps = Math.round(this.frames * 1000 / (now - this.fpsAt));
      this.frames = 0;
      this.fpsAt = now;
      this.zone.run(() => this.fps.set(fps));
    }
  }

  private onMessage(data: any): void {
    switch (data.type) {
      case 'key':
        this.zone.run(() => {
          this.keyIsDown = data.down;
          this.keyEvent$.next({ down: data.down, time: data.time });
        });
        break;
      case 'pattern':
        this.zone.run(() => this.decode$.next({ type: 'pattern', pattern: data.pattern, unitMs: data.unitMs }));
        break;
      case 'char':
        this.zone.run(() => this.decode$.next({ type: 'char', pattern: data.pattern, unitMs: data.unitMs, wpm: data.wpm }));
        break;
      case 'word':
        this.zone.run(() => this.decode$.next({ type: 'word' }));
        break;
      case 'newline':
        this.zone.run(() => this.decode$.next({ type: 'newline' }));
        break;
      case 'scope':
        this.scope.push(data.env, data.raw, data.key);
        this.scope.hi = data.hi;
        this.scope.lo = data.lo;
        this.scope.noise = data.noise;
        this.scope.signal = data.signal;
        break;
      case 'stat':
        this.zone.run(() => this.status.set({
          state: data.state, gate: data.gate === 'open' ? 'open' : 'closed', freq: 0, wpm: data.wpm,
          snrDb: data.snrDb, windowMs: this.fps() ? Math.round(1000 / this.fps()) : 33,
        }));
        break;
    }
  }
}
