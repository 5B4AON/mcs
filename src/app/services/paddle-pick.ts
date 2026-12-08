/**
 * Morse Code Studio
 */

import type { PaddleMode } from './settings-common';

/** What a paddle keyer knows when it chooses its next element (contacts already merged with their memory) */
export interface PaddlePickState {
  /** The dit paddle is closed or its memory is latched */
  hasDit: boolean;
  /** The dah paddle is closed or its memory is latched */
  hasDah: boolean;
  /** The element sent last, null at the start of a character */
  lastElement: 'dit' | 'dah' | null;
}

/**
 * The paddle keyer's decision rule, shared by the keyboard, MIDI and serial keyers (each keeps its own state,
 * timers and memory flags) and the Discover paddle demo. Pure.
 *
 *  - **Iambic A / B**: a squeeze alternates; one paddle repeats its element. Iambic B adds one opposite
 *    element after the last one when both are released.
 *  - **Ultimatic**: a squeeze repeats the last element.
 *  - **Single lever**: dit wins over dah, no alternation.
 *
 * Returns null when nothing is left to send. The caller clears the memory flag of the element it gets.
 */
export function pickPaddleElement(mode: PaddleMode, state: PaddlePickState): 'dit' | 'dah' | null {
  const { hasDit, hasDah, lastElement } = state;
  const bothActive = hasDit && hasDah;

  if (mode === 'iambic-b' || mode === 'iambic-a') {
    if (bothActive) return lastElement === 'dit' ? 'dah' : 'dit';
    if (hasDit) return 'dit';
    if (hasDah) return 'dah';
    if (mode === 'iambic-b' && lastElement) return lastElement === 'dit' ? 'dah' : 'dit';
    return null;
  }
  if (mode === 'ultimatic') {
    if (bothActive) return lastElement || 'dit';
    if (hasDit) return 'dit';
    if (hasDah) return 'dah';
    return null;
  }
  if (hasDit) return 'dit';
  if (hasDah) return 'dah';
  return null;
}
