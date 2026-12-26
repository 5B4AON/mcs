/**
 * Morse Code Studio
 */

/**
 * The full-screen text size scale (pure). The stored setting stays a multiplier of the fitted base size
 * (`fullscreenFontSize`, 24 units per ×1). The toolbar shows it as a level from 1 to 10 in steps of 0.5:
 * level 1 is the smallest readable size for the screen (below the base), level 10 the largest size that fits
 * the current screen and view, and the levels between are spaced geometrically, so every step changes the
 * size by the same percentage and the whole range looks evenly spread, from a phone to a large monitor.
 */

/** Sizes in px measured from the view: the smallest size, the fitted base, the largest that fits, and the line width. */
export interface FontFit {
  min: number;
  base: number;
  cap: number;
  line: number;
}

/** Stored units per ×1 of the base size. */
export const FONT_UNITS = 24;
export const FONT_LEVEL_MIN = 1;
export const FONT_LEVEL_MAX = 10;
export const FONT_LEVEL_STEP = 0.5;

/** Width of a typical wide capital letter, in em (the same figure the CSS uses for its width limit). */
const CAPITAL_WIDTH_EM = 0.65;

/** The largest size in px (the smallest one when the screen leaves no room above it). */
function largestSize(fit: FontFit): number {
  return Math.max(fit.cap, fit.min);
}

/** The size in px of a level. */
function sizeAtLevel(level: number, fit: FontFit): number {
  const fraction = (level - FONT_LEVEL_MIN) / (FONT_LEVEL_MAX - FONT_LEVEL_MIN);
  return fit.min * Math.pow(largestSize(fit) / fit.min, fraction);
}

/** True when the scale has a real range; otherwise both buttons stay disabled. */
export function fontScaleUsable(fit: FontFit): boolean {
  return fit.min > 0 && fit.base > 0 && largestSize(fit) / fit.min >= 1.05;
}

/** The level (1–10, in 0.5 steps) that shows a stored size on this screen; sizes beyond the range show as its ends. */
export function fontLevelOf(fontSize: number, fit: FontFit): number {
  if (!fontScaleUsable(fit)) return FONT_LEVEL_MIN;
  const max = largestSize(fit);
  const px = Math.min(Math.max(fontSize / FONT_UNITS * fit.base, fit.min), max);
  const fraction = Math.log(px / fit.min) / Math.log(max / fit.min);
  const level = FONT_LEVEL_MIN + fraction * (FONT_LEVEL_MAX - FONT_LEVEL_MIN);
  return Math.round(level / FONT_LEVEL_STEP) * FONT_LEVEL_STEP;
}

/** The stored size for a level on this screen (two decimals, so even a small range keeps its 0.5 steps). */
export function fontSizeAtLevel(level: number, fit: FontFit): number {
  const clamped = Math.min(FONT_LEVEL_MAX, Math.max(FONT_LEVEL_MIN, level));
  return Math.round(sizeAtLevel(clamped, fit) / fit.base * FONT_UNITS * 100) / 100;
}

/** What the tooltip says about a level: the size in px and roughly how many characters fit across. */
export function fontLevelDescription(level: number, fit: FontFit): string {
  const px = sizeAtLevel(level, fit);
  const chars = fit.line > 0 && px > 0 ? Math.max(1, Math.floor(fit.line / (px * CAPITAL_WIDTH_EM))) : 0;
  const across = chars > 0 ? `, about ${chars} ${chars === 1 ? 'character' : 'characters'} across` : '';
  const largest = level >= FONT_LEVEL_MAX ? ' (the largest that fits this screen)' : '';
  return `Size ${level.toFixed(1)} of ${FONT_LEVEL_MAX}: about ${Math.round(px)} px${across}${largest}`;
}
