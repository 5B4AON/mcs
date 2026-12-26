/**
 * Morse Code Studio
 */

import { Injectable, computed, signal } from '@angular/core';

/** A camera mode from this many frames per second up counts as fast */
const FAST_FPS = 50;

/** Only brightness levels are read from the picture, so it is small: less work per frame, and faster modes */
const SMALL_PICTURE: MediaTrackConstraints = { width: { ideal: 640 }, height: { ideal: 480 } };

/** What a camera request ended in, for the cards that show it. */
export type CameraError = 'unsupported' | 'denied' | 'busy' | 'failed';

/**
 * One camera stream shared by everything that needs the camera: the Flashlight Output (it switches the
 * rear flashlight through the video track's `torch` constraint) and the Video Decoder (frames for the detector,
 * the viewfinders, zoom).
 *
 * Each user takes the camera with `acquire(owner)` and gives it back with `release(owner)`; the stream is
 * opened for the first owner and stopped when the last one releases it, so the camera and its LED never
 * stay on without a reason. Opening always follows a user action or an already granted permission
 * (`permissionGranted()`), never a surprise permission prompt.
 */
@Injectable({ providedIn: 'root' })
export class CameraService {
  /** Why the last request failed (null while it works or before the first request) */
  readonly error = signal<CameraError | null>(null);

  /** The cameras of this device (names are empty until the camera permission was given once) */
  readonly devices = signal<MediaDeviceInfo[]>([]);

  /** At least one camera exists: the Video Decoder is only offered then */
  readonly present = computed(() => this.devices().length > 0);

  /** The open stream; changes when the camera is opened again, so a viewfinder can bind to it */
  readonly liveStream = signal<MediaStream | null>(null);

  /** Zoom steps the browser could not do in the camera: the picture is magnified instead (1 = none) */
  readonly digitalZoom = signal(1);

  /** What the last torch check saw (camera name, facing mode, reported capabilities), for the cards to show */
  diagnostic = '';

  private stream: MediaStream | null = null;
  private video: HTMLVideoElement | null = null;
  private opening: Promise<MediaStreamTrack | null> | null = null;
  private readonly owners = new Set<string>();

  constructor() {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
      void this.refreshDevices();
      navigator.mediaDevices.addEventListener?.('devicechange', () => void this.refreshDevices());
    }
  }

  /** Read the list of cameras again */
  async refreshDevices(): Promise<void> {
    try {
      this.devices.set((await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'));
    } catch {
      this.devices.set([]);
    }
  }

  /** The hidden video that plays the stream (frames are read from it) */
  get videoElement(): HTMLVideoElement | null {
    return this.video;
  }

  /** The id of the camera that is open */
  get deviceId(): string {
    return this.track?.getSettings().deviceId ?? '';
  }

  /** Hardware zoom range of the open camera, or null when it has none */
  get zoomRange(): { min: number; max: number; step: number } | null {
    const caps = this.track?.getCapabilities?.() as (MediaTrackCapabilities & { zoom?: { min: number; max: number; step?: number } }) | undefined;
    return caps?.zoom ? { min: caps.zoom.min, max: caps.zoom.max, step: caps.zoom.step || 0.1 } : null;
  }

  /**
   * Set the picture controls (`controls`, e.g. the exposure) and the zoom (1 = none) in one request, so that one
   * cannot undo the other. The zoom is done in the camera where it can (the picture then really is magnified,
   * and sharper), otherwise digitally (`digitalZoom`, applied by the viewfinders and the sampling area).
   * Resolves false when the camera refused the request.
   */
  async setPicture(zoom: number, controls: Record<string, unknown> = {}): Promise<boolean> {
    const range = this.zoomRange;
    const track = this.track;
    const set = { ...controls };
    if (range) set['zoom'] = Math.max(range.min, Math.min(range.max, zoom));
    let accepted = true;
    if (track && Object.keys(set).length) {
      try {
        await track.applyConstraints({ advanced: [set as MediaTrackConstraintSet] });
      } catch {
        accepted = false;
      }
    }
    this.digitalZoom.set(range && accepted ? 1 : Math.max(1, zoom));
    return accepted;
  }

  /** Whether this browser can open a camera at all */
  get supported(): boolean {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  /** The live video track, or null while the camera is closed */
  get track(): MediaStreamTrack | null {
    const t = this.stream?.getVideoTracks()[0];
    return t && t.readyState === 'live' ? t : null;
  }

  /**
   * Whether the open camera can switch its flashlight. Chrome fills in `torch` late on some phones (only
   * once frames flow, and only on the main rear lens), so this waits for it, then simply tries the
   * constraint, then tries the other rear cameras.
   */
  async ensureTorch(): Promise<boolean> {
    if (await this.trackHasTorch()) return true;
    const first = this.track;
    // The default camera has no torch: try the other rear cameras by name
    let devices: MediaDeviceInfo[] = [];
    try { devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch { /* keep the diagnostic */ }
    const firstId = first?.getSettings().deviceId;
    const tried = [`default: ${this.describe(first)}`];
    for (const d of devices) {
      if (d.deviceId === firstId || /front|user|selfie/i.test(d.label)) continue;
      try {
        await this.reopen({ deviceId: { exact: d.deviceId } });
      } catch { continue; }
      if (await this.trackHasTorch()) return true;
      tried.push(`${d.label || d.deviceId.slice(0, 6)}: ${this.describe(this.track)}`);
    }
    this.diagnostic = tried.join(' | ');
    return false;
  }

  private describe(track: MediaStreamTrack | null | undefined): string {
    if (!track) return 'no camera';
    const caps = track.getCapabilities?.() as Record<string, unknown> | undefined;
    const st = track.getSettings();
    return `${track.label || 'camera'} facing=${st.facingMode ?? '?'} caps=[${caps ? Object.keys(caps).join(',') : 'none'}]`;
  }

  private async trackHasTorch(): Promise<boolean> {
    for (let i = 0; i < 6; i++) {
      const track = this.track;
      if (!track) return false;
      const caps = track.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
      if (caps?.torch) return true;
      await new Promise(r => setTimeout(r, 250));
    }
    // Not reported: the constraint itself is the real test (an unsupported one is rejected)
    const track = this.track;
    if (!track) return false;
    try {
      await track.applyConstraints({ advanced: [{ torch: true } as MediaTrackConstraintSet] });
      await track.applyConstraints({ advanced: [{ torch: false } as MediaTrackConstraintSet] });
      return true;
    } catch {
      return false;
    }
  }

  /** True when the browser already holds the camera permission, so opening it will not ask */
  async permissionGranted(): Promise<boolean> {
    try {
      const status = await navigator.permissions.query({ name: 'camera' as PermissionName });
      return status.state === 'granted';
    } catch {
      return false;
    }
  }

  /** Take the camera for `owner` (opens it for the first one). Resolves with the video track, or null on failure. */
  async acquire(owner: string, deviceId = ''): Promise<MediaStreamTrack | null> {
    if (!this.supported) { this.error.set('unsupported'); return null; }
    this.owners.add(owner);
    const live = this.track;
    if (live && (!deviceId || live.getSettings().deviceId === deviceId)) return live;
    if (!this.opening) {
      this.opening = this.open(deviceId).finally(() => { this.opening = null; });
    }
    const track = await this.opening;
    if (!track) this.owners.delete(owner);
    return track;
  }

  /** Give the camera back; the last owner stops it */
  release(owner: string): void {
    this.owners.delete(owner);
    if (this.owners.size === 0) this.close();
  }

  private async open(deviceId: string): Promise<MediaStreamTrack | null> {
    try {
      try {
        await this.reopen(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: 'environment' } });
      } catch (e) {
        // A camera that is gone (unplugged, id changed): the default one instead
        if (!deviceId || (e as DOMException)?.name !== 'OverconstrainedError') throw e;
        await this.reopen({ facingMode: { ideal: 'environment' } });
      }
    } catch (e) {
      const name = (e as DOMException)?.name;
      this.error.set(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied'
        : name === 'NotReadableError' ? 'busy' : 'failed');
      return null;
    }
    this.error.set(null);
    void this.refreshDevices();
    return this.track;
  }

  /** Replace the stream by one opened with `video` constraints; the frames are played in a hidden video so the camera starts delivering */
  private async reopen(video: MediaTrackConstraints): Promise<void> {
    this.close();
    // A high frame rate sharpens the edges of a blinking light (a frame is the shortest time that can be told apart).
    // Only ideals: the closest the camera has is used.
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { ...video, ...SMALL_PICTURE, frameRate: { ideal: 60 } },
      audio: false,
    });
    await this.preferFrameRate(stream.getVideoTracks()[0]);
    this.stream = stream;
    this.liveStream.set(stream);
    this.digitalZoom.set(1);
    const track = stream.getVideoTracks()[0];
    // The browser or the OS can end the track (camera taken by another app); the next acquire() reopens it
    track.addEventListener('ended', () => {
      if (this.stream === stream) { this.stream = null; this.liveStream.set(null); }
    });
    const el = document.createElement('video');
    el.muted = true;
    el.playsInline = true;
    el.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
    el.srcObject = stream;
    document.body.appendChild(el);
    this.video = el;
    try { await el.play(); } catch { /* the stream is open either way */ }
  }

  /**
   * The browser weighs the ideals of a request together, so it may settle for 30 fps at the asked size although the
   * camera has a faster mode at another one. This asks the chosen camera for a fast mode as a must; a camera without
   * one refuses and the track stays as it is.
   */
  private async preferFrameRate(track: MediaStreamTrack): Promise<void> {
    if ((track.getSettings().frameRate ?? 0) >= FAST_FPS) return;
    try {
      await track.applyConstraints({ ...SMALL_PICTURE, frameRate: { min: FAST_FPS, ideal: 60 } });
    } catch { /* no fast mode */ }
  }

  private close(): void {
    this.video?.remove();
    this.video = null;
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.liveStream.set(null);
  }
}
