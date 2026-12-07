/**
 * Morse Code Studio
 */

import { signal } from '@angular/core';

/** How long the caption beside the typing switch stays after a flip */
const CAPTION_MS = 3500;

/** What the switch just did, in words a newcomer understands */
export const TYPING_CAPTION = {
  live: 'Live: sends as you type',
  liveSent: 'Live: sends as you type.\nYour text was sent.',
  liveNotSent: 'Live: sends as you type.\nYour text was not sent: press Enter to send it.',
  liveNotSentFullscreen: 'Live: sends as you type.\nYour text was not sent: switch back to Send on Enter and press Enter.',
  enter: 'Sends when you press Enter',
} as const;

/**
 * The short caption shown beside the Send on Enter / Live switch for a moment after a flip
 * (main screen and full screen). The text drives a status region that is always in the page,
 * so screen readers announce it; `visible` fades it. It goes away at the next press or key anywhere on the page.
 */
export class TypingCaption {
  readonly text = signal('');
  readonly visible = signal(false);
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** A press or key anywhere (not the flip itself: it is registered after the press that caused the caption) hides it */
  private readonly onPress = (): void => this.hide();

  show(text: string): void {
    this.text.set(text);
    this.visible.set(true);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), CAPTION_MS);
    document.addEventListener('pointerdown', this.onPress, true);
    document.addEventListener('keydown', this.onPress, true);
  }

  hide(): void {
    this.visible.set(false);
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    document.removeEventListener('pointerdown', this.onPress, true);
    document.removeEventListener('keydown', this.onPress, true);
  }

  destroy(): void {
    this.hide();
  }
}
