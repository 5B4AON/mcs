/**
 * Morse Code Studio
 */

/**
 * Picker id of the key behind a decoder input path: `keyboard-straight`, `keyboard:N`, `midi:N`, `serial:N`
 * (N = mapping index), `mouse`, `touch` or `micbias`. Null for paths that are not a key (the Audio and Video Decoder).
 * The fullscreen touch keyer and the main-screen touch keyer (sprite) both arrive as `touch*`. Pure.
 */
export function keyInputId(inputPath: string | undefined): string | null {
  if (!inputPath) return null;
  if (inputPath === 'keyboardStraightKey') return 'keyboard-straight';
  if (inputPath === 'mouseStraightKey' || inputPath === 'mousePaddle') return 'mouse';
  if (inputPath === 'touchStraightKey' || inputPath === 'touchPaddle') return 'touch';
  if (inputPath === 'micBiasStraightKey') return 'micbias';
  const mapped = /^(keyboard|midi|serial)(?:Paddle|StraightKey):(\d+)$/.exec(inputPath);
  return mapped ? `${mapped[1]}:${mapped[2]}` : null;
}
