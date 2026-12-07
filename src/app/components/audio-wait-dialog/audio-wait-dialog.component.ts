/**
 * Morse Code Studio
 */

import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, effect, inject } from '@angular/core';
import { AudioGateService } from '../../services/audio-gate.service';
import { focusDialog, restoreDialogFocus, trapDialogTabKey } from '../modal-accessibility';

/**
 * The popup shown while sound is being turned on for a first action (`AudioGateService`). It covers the
 * page, so no touch or key reaches anything else, and closes by itself once sound is audible. When the
 * browser needs a tap it offers one button; when the sound cannot start it says why.
 */
@Component({
  selector: 'app-audio-wait-dialog',
  standalone: true,
  template: `
    <div class="aw-overlay">
      <div #dialog class="aw-dialog" role="alertdialog" aria-modal="true" aria-labelledby="aw-title"
           aria-describedby="aw-message" tabindex="-1" (keydown)="onKeydown($event)">
        @switch (gate.state()) {
          @case ('tap') {
            <h3 id="aw-title">Tap to turn the sound on</h3>
            <p id="aw-message">Your browser needs one tap before it plays sound.</p>
            <div class="aw-actions">
              <button #primary type="button" class="pill-btn pill-primary" (click)="gate.tap()">Tap to start sound</button>
              <button type="button" class="pill-btn" (click)="gate.cancel()">Cancel</button>
            </div>
          }
          @case ('failed') {
            <h3 id="aw-title">The sound could not start</h3>
            <p id="aw-message">{{ gate.message() }}</p>
            <div class="aw-actions">
              <button #primary type="button" class="pill-btn" (click)="gate.cancel()">Close</button>
            </div>
          }
          @default {
            <h3 id="aw-title">Getting the sound ready</h3>
            <p id="aw-message" aria-live="polite">One moment. Your Morse plays as soon as the sound is on.</p>
            <div class="aw-spinner" aria-hidden="true"></div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .aw-overlay {
      position: fixed;
      inset: 0;
      z-index: 10200;
      background: rgba(0, 0, 0, 0.65);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }
    .aw-dialog {
      background: #1a1a2a;
      border: 1px solid #444;
      border-radius: 12px;
      width: 100%;
      max-width: 380px;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
      padding: .85rem 1.25rem 1rem;
      text-align: center;
    }
    .aw-dialog:focus { outline: none; }
    h3 { margin: 0 0 .5rem; font-size: 1.1rem; color: #8cf; font-weight: 600; }
    p { margin: 0; font-size: .92rem; color: #bbc; line-height: 1.45; }
    .aw-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; margin-top: .9rem; }
    .aw-spinner {
      width: 22px;
      height: 22px;
      margin: .9rem auto 0;
      border: 3px solid #445;
      border-top-color: #8cf;
      border-radius: 50%;
      animation: aw-spin 0.9s linear infinite;
    }
    @keyframes aw-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) {
      .aw-spinner { animation: none; border-top-color: #8cf; border-right-color: #8cf; }
    }
  `],
})
export class AudioWaitDialogComponent implements AfterViewInit, OnDestroy {
  readonly gate = inject(AudioGateService);

  @ViewChild('dialog') private dialog?: ElementRef<HTMLElement>;
  @ViewChild('primary') private primary?: ElementRef<HTMLElement>;

  private readonly focusReturnTarget =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  constructor() {
    // The tap and failure buttons take the focus when they appear
    effect(() => {
      const state = this.gate.state();
      if (state === 'tap' || state === 'failed') {
        setTimeout(() => this.primary?.nativeElement.focus());
      } else if (this.dialog) {
        this.dialog.nativeElement.focus();
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.dialog) focusDialog(this.dialog.nativeElement);
  }

  ngOnDestroy(): void {
    restoreDialogFocus(this.focusReturnTarget);
  }

  /** Escape cancels; every other key stays here, so typing and keyers do nothing while the popup waits. */
  onKeydown(event: KeyboardEvent): void {
    if (this.dialog) trapDialogTabKey(event, this.dialog.nativeElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      this.gate.cancel();
    }
    event.stopPropagation();
  }
}
