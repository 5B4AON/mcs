/**
 * Morse Code Studio
 */

import { AfterViewInit, Component, ElementRef, EventEmitter, OnDestroy, Output, ViewChild, inject } from '@angular/core';
import { CameraInputService, cameraStatusText } from '../../services/camera-input.service';
import { CameraService } from '../../services/camera.service';
import { SettingsService } from '../../services/settings.service';
import { BackCloseDirective } from '../back-close.directive';
import { CameraViewComponent } from '../camera-view/camera-view.component';
import { focusDialog, restoreDialogFocus, trapDialogTabKey } from '../modal-accessibility';
import {
  CAMERA_EXPOSURE_LEVEL_MAX, CAMERA_EXPOSURE_LEVEL_MIN, CAMERA_SIZE_MAX, CAMERA_SIZE_MIN, CAMERA_ZOOM_MAX, CAMERA_ZOOM_MIN,
  cameraExposureMs,
} from '../settings-items/camera-input/camera-input-item.model';
import { StepperComponent } from '../settings-items/stepper/stepper.component';

/**
 * Full-screen camera view: aim the camera and set the detection circle. The picture fills the screen with the
 * crosshair and the circle (what the detector averages); two fingers (or the mouse wheel) zoom, a slider sets the
 * circle's size.
 * Everything is saved at once (like the Mode list), the detector keeps decoding meanwhile. With Manual exposure the
 * exposure control is here, the dark picture can be brightened on screen, and a warning shows when the circle is
 * washed out. Opened by a tap on the viewfinder in the scope; Back, Escape or the close button return.
 */
@Component({
  selector: 'app-camera-view-dialog',
  standalone: true,
  imports: [BackCloseDirective, CameraViewComponent, StepperComponent],
  templateUrl: './camera-view-dialog.component.html',
  styleUrl: './camera-view-dialog.component.css',
})
export class CameraViewDialogComponent implements AfterViewInit, OnDestroy {
  readonly settings = inject(SettingsService);
  readonly camera = inject(CameraService);
  readonly cameraInput = inject(CameraInputService);

  readonly sizeMin = CAMERA_SIZE_MIN;
  readonly sizeMax = CAMERA_SIZE_MAX;
  readonly exposureMin = CAMERA_EXPOSURE_LEVEL_MIN;
  readonly exposureMax = CAMERA_EXPOSURE_LEVEL_MAX;

  @ViewChild('dialog') private dialog?: ElementRef<HTMLElement>;

  private readonly focusReturnTarget =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  /** The close button, Escape or the browser Back button */
  @Output() closed = new EventEmitter<void>();

  readonly backClose = (): void => { this.closed.emit(); };

  /** Upper end of the zoom: the camera's own where it has a zoom, else the digital limit */
  get zoomMax(): number {
    return Math.min(CAMERA_ZOOM_MAX, this.camera.zoomRange?.max ?? CAMERA_ZOOM_MAX);
  }

  readonly zoomMin = CAMERA_ZOOM_MIN;

  ngAfterViewInit(): void {
    if (this.dialog) focusDialog(this.dialog.nativeElement, '.cvd-close-btn');
  }

  ngOnDestroy(): void {
    restoreDialogFocus(this.focusReturnTarget);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.closed.emit();
      return;
    }
    if (this.dialog) trapDialogTabKey(event, this.dialog.nativeElement);
  }

  statusText(): string {
    return cameraStatusText(this.cameraInput.status(), this.cameraInput.fps(), this.cameraInput.error());
  }

  /** Saved at once; the Video Decoder applies a new zoom (in the camera, or digitally) */
  setSize(value: number): void {
    this.settings.updateAndPersist({ cameraInputSize: Math.round(value) });
  }

  /** The fixed exposure time of the Manual exposure, in ms, as text */
  exposureText(): string {
    return cameraExposureMs(this.settings.settings().cameraInputExposureLevel).toFixed(1);
  }

  setExposure(value: number): void {
    this.settings.updateAndPersist({ cameraInputExposureLevel: Math.round(value) });
  }

  setBrighten(event: Event): void {
    this.settings.updateAndPersist({ cameraInputBrighten: (event.target as HTMLInputElement).checked });
  }

  setZoom(value: number): void {
    this.settings.updateAndPersist({ cameraInputZoom: Math.round(value * 100) / 100 });
  }
}
