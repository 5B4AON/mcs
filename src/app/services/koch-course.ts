/**
 * Morse Code Studio
 */

/** The `localStorage` flag set once a Koch round has been played on this device, so the next visit can offer to continue the lesson. */
export const KOCH_STARTED_KEY = 'mcsKochStarted';

export function markKochStarted(): void {
  try { localStorage.setItem(KOCH_STARTED_KEY, '1'); } catch { /* storage unavailable */ }
}

export function kochStarted(): boolean {
  try { return localStorage.getItem(KOCH_STARTED_KEY) === '1'; } catch { return false; }
}
