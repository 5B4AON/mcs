/**
 * Morse Code Studio
 */

/*
 * Time keeping shared by the real-time paddle keyers (keyboard, mouse, touch, MIDI and serial). A paddle keyer has
 * no audio-clock timeline like the encoder: it sounds each element when its timer fires. If every timer simply
 * waits "one element" from whenever the previous one finished, each delay (timer lateness, and the change
 * detection that runs inside every key edge) is added to the length of the element and gap, and the keyer sounds
 * slower than its WPM (about 15 % slower on a slow machine). Instead each keyer keeps a fixed time grid: every
 * element and gap is aimed at an absolute time computed from the planned start of the element before it, so
 * lateness never accumulates. Pure; no Angular.
 */

/**
 * When the next element is meant to start.
 *
 * @param plannedAt the planned start from the previous element's grid, or null when the keyer was idle (the first
 *                  element of a run starts at once)
 * @param now       the current time (performance.now())
 * @param ditMs     one dit; a keyer more than this behind its grid was stalled (a busy main thread, a background
 *                  tab) and starts again from now rather than sending elements back to back to catch up
 */
export function plannedElementStart(plannedAt: number | null, now: number, ditMs: number): number {
  if (plannedAt === null) return now;
  return now - plannedAt > ditMs ? now : plannedAt;
}

/** Milliseconds from now until the absolute page time `at` (never negative), for `setTimeout` */
export function msUntil(at: number): number {
  return Math.max(0, at - performance.now());
}
