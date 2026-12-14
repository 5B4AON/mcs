/**
 * Morse Code Studio
 */

import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

/** How long the note stays on screen */
const NOTICE_MS = 2500;

/**
 * The short "not available here" note of the Keyboard Shortcuts: a shortcut was pressed that has nothing to do on
 * the screen shown. It is one status element attached to the page body (so the full-screen view cannot cover it),
 * announced by screen readers, without clicks, and replaced by the next note.
 */
@Injectable({ providedIn: 'root' })
export class ShortcutNoticeService {
  private readonly doc = inject(DOCUMENT);
  private el: HTMLElement | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(text: string): void {
    if (!this.el) {
      this.el = this.doc.createElement('div');
      this.el.className = 'shortcut-notice';
      this.el.setAttribute('role', 'status');
      this.el.setAttribute('aria-live', 'polite');
      this.doc.body.appendChild(this.el);
    }
    this.el.textContent = text;
    this.el.classList.add('show');
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.el?.classList.remove('show'), NOTICE_MS);
  }
}
