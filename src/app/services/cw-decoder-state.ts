/**
 * Morse Code Studio
 */

import type { AppSettings } from './settings.service';

/**
 * Whether the CW tone decoder is listening: it is set up (`cwInputEnabled`, Settings) and chosen in the
 * main screen's Mode list (`cwDecoderActive`). Everything that starts, stops or shows the decoder asks this.
 */
export function cwDecoderOn(s: Pick<AppSettings, 'cwInputEnabled' | 'cwDecoderActive'>): boolean {
  return s.cwInputEnabled && s.cwDecoderActive;
}

/**
 * Whether the camera decoder is watching: it is set up (`cameraInputEnabled`, Settings) and chosen in the
 * main screen's Mode list (`cameraDecoderActive`).
 */
export function cameraDecoderOn(s: Pick<AppSettings, 'cameraInputEnabled' | 'cameraDecoderActive'>): boolean {
  return s.cameraInputEnabled && s.cameraDecoderActive;
}
