/**
 * Morse Code Studio
 */

import { ApplicationRef, EnvironmentInjector, Injectable, createComponent, inject, signal } from '@angular/core';
import { CameraViewDialogComponent } from '../components/camera-view-dialog/camera-view-dialog.component';

/**
 * Opens the full-screen camera view from code. The dialog is attached to the page body, so no ancestor of the scope
 * that opens it (the full-screen view's size container, for one) can confine its fixed layout. One view at a time.
 */
@Injectable({ providedIn: 'root' })
export class CameraViewService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  /** The full-screen camera view is open */
  readonly open = signal(false);

  show(): void {
    if (this.open()) return;
    const ref = createComponent(CameraViewDialogComponent, { environmentInjector: this.injector });
    const close = (): void => {
      this.open.set(false);
      this.appRef.detachView(ref.hostView);
      ref.destroy();
    };
    ref.instance.closed.subscribe(close);
    this.appRef.attachView(ref.hostView);
    document.body.appendChild(ref.location.nativeElement);
    this.open.set(true);
  }
}
