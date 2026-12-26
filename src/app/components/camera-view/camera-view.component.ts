/**
 * Morse Code Studio
 */

import { Component, ElementRef, EventEmitter, Input, OnDestroy, Output, effect, inject, signal, viewChild, AfterViewInit } from '@angular/core';
import { CameraInputService } from '../../services/camera-input.service';
import { CameraService } from '../../services/camera.service';
import { SettingsService } from '../../services/settings.service';
import { CAMERA_ZOOM_MAX, CAMERA_ZOOM_MIN } from '../settings-items/camera-input/camera-input-item.model';

/**
 * `app-camera-view` — the picture of the camera with the crosshair and the detection circle (its size is the
 * setting, its place the middle of the picture). Used small in the
 * scope, in the box where the CW scope draws its spectrum (a tap opens the full-screen view, `activated`), and
 * large in `app-camera-view-dialog`, where `interactive` lets two fingers (or the mouse wheel) zoom.
 *
 * The whole picture is shown (`contain`); the circle's size on screen follows from the picture's own scale, so what
 * lies inside it is what the detector averages.
 */
@Component({
  selector: 'app-camera-view',
  standalone: true,
  templateUrl: './camera-view.component.html',
  styleUrl: './camera-view.component.css',
})
export class CameraViewComponent implements AfterViewInit, OnDestroy {
  /** Two-finger and mouse-wheel zoom (the full-screen view) */
  @Input() interactive = false;

  /** A tap on the picture (when not interactive) */
  @Output() activated = new EventEmitter<void>();

  readonly camera = inject(CameraService);
  private readonly cameraInput = inject(CameraInputService);
  readonly settings = inject(SettingsService);

  private readonly box = viewChild<ElementRef<HTMLElement>>('box');
  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');

  private readonly boxW = signal(0);
  private readonly boxH = signal(0);
  private readonly videoW = signal(0);
  private readonly videoH = signal(0);
  private resizeObs: ResizeObserver | null = null;

  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinchStart: { distance: number; zoom: number } | null = null;

  constructor() {
    effect(() => {
      const stream = this.camera.liveStream();
      const el = this.video()?.nativeElement;
      if (!el) return;
      el.srcObject = stream;
      if (stream) el.play().catch(() => { /* shown once the browser allows it */ });
    });
  }

  ngAfterViewInit(): void {
    const box = this.box()?.nativeElement;
    if (box) {
      this.resizeObs = new ResizeObserver(() => this.measure());
      this.resizeObs.observe(box);
      this.measure();
    }
  }

  ngOnDestroy(): void {
    this.resizeObs?.disconnect();
  }

  /** Picture size, once the browser knows it */
  onVideoSize(): void {
    const v = this.video()?.nativeElement;
    if (v) {
      this.videoW.set(v.videoWidth);
      this.videoH.set(v.videoHeight);
    }
  }

  private measure(): void {
    const box = this.box()?.nativeElement;
    if (!box) return;
    this.boxW.set(box.clientWidth);
    this.boxH.set(box.clientHeight);
  }

  /** On-screen pixels per picture pixel, with no zoom */
  private scale(): number {
    const vw = this.videoW(), vh = this.videoH();
    if (!vw || !vh) return 0;
    return Math.min(this.boxW() / vw, this.boxH() / vh);
  }

  /** Diameter of the detection circle on screen */
  diameter(): number {
    const vw = this.videoW(), vh = this.videoH();
    return this.settings.settings().cameraInputSize / 100 * Math.min(vw, vh) * this.scale();
  }

  /**
   * The short exposure of the detector makes the picture dark; the viewfinders brighten it by the ratio to a normal
   * exposure (about 1/60 s), up to a limit. Nothing is changed in what the detector sees. In the full-screen view
   * (`interactive`) this can be switched off, to see the picture as it is.
   */
  brightness(): string | null {
    if (this.interactive && !this.settings.settings().cameraInputBrighten) return null;
    const ms = this.cameraInput.fastExposureMs();
    return ms > 0 ? `brightness(${Math.min(8, Math.max(1, 16.7 / ms)).toFixed(1)})` : null;
  }

  onClick(): void {
    if (!this.interactive) this.activated.emit();
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.interactive) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.startPinchIfTwo();
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.interactive || !this.pointers.has(event.pointerId)) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 2 && this.pinchStart) {
      this.setZoom(this.pinchStart.zoom * this.pinchDistance() / this.pinchStart.distance);
    }
  }

  onPointerUp(event: PointerEvent): void {
    this.pointers.delete(event.pointerId);
    this.startPinchIfTwo();
  }

  onWheel(event: WheelEvent): void {
    if (!this.interactive) return;
    event.preventDefault();
    this.setZoom(this.settings.settings().cameraInputZoom * Math.exp(-event.deltaY * 0.0015));
  }

  private startPinchIfTwo(): void {
    this.pinchStart = this.pointers.size === 2
      ? { distance: Math.max(1, this.pinchDistance()), zoom: this.settings.settings().cameraInputZoom }
      : null;
  }

  private pinchDistance(): number {
    const [a, b] = [...this.pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  /** The zoom is saved at once, like the Mode list; the Video Decoder applies it (in the camera, or digitally) */
  private setZoom(factor: number): void {
    const max = Math.min(CAMERA_ZOOM_MAX, this.camera.zoomRange?.max ?? CAMERA_ZOOM_MAX);
    const zoom = Math.round(Math.max(CAMERA_ZOOM_MIN, Math.min(max, factor)) * 100) / 100;
    if (zoom !== this.settings.settings().cameraInputZoom) this.settings.updateAndPersist({ cameraInputZoom: zoom });
  }
}
