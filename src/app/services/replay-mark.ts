/**
 * Morse Code Studio
 */

import type { ReplaySource } from './morse-encoder.service';

/** A replay asked for from the screen: the text, and who owns the line it was taken from (null when it is not a line on screen). */
export interface ReplayRequest {
  text: string;
  shown: ReplaySource | null;
}

/** Who owns a display line, in the form a replay carries (see `MorseEncoderService.startReplay`). */
export function replaySourceOf(line: { type: 'rx' | 'tx'; name?: string; color?: string } | null): ReplaySource | null {
  return line ? { source: line.type, name: line.name, color: line.color } : null;
}

/** A stretch of a text, in UTF-16 units: `start` included, `end` excluded. */
export interface TextRange {
  start: number;
  end: number;
}

/** The replayed character that is sounding, in terms of the replay text (see `MorseEncoderService.replayCursor`). */
export interface ReplayCursor {
  text: string;
  index: number;
  end: number;
}

/**
 * Where the character that a replay is sounding sits in the text it was taken from. A replay plays the end of
 * a text that is on screen, after its white space has been collapsed to single spaces and its letters made
 * upper case (`MorseEncoderService.startReplay`), so the replay text is found again as the end of the same
 * normalisation of `text`. Null when the text no longer ends with the replay text (it changed meanwhile), or
 * when the token that sounds is a gap, which marks nothing.
 *
 * @param text    The text on screen the replay was taken from
 * @param replay  The replay text
 * @param index   Where the sounding token starts in the replay text
 * @param end     Where it ends (exclusive); a prosign such as `<AR>` is one token
 */
export function replayMarkRange(text: string, replay: string, index: number, end: number): TextRange | null {
  if (!replay || index < 0 || end <= index || end > replay.length || /^\s+$/.test(replay.slice(index, end))) return null;
  // The text as the replay saw it, each character remembering where it came from
  const norm: string[] = [];
  const from: number[] = [];
  const to: number[] = [];
  let at = 0;
  let gap = false;
  for (const char of text) {
    const next = at + char.length;
    if (/\s/.test(char)) {
      if (!gap) {
        norm.push(' ');
        from.push(at);
        to.push(next);
      } else {
        to[to.length - 1] = next;
      }
      gap = true;
    } else {
      gap = false;
      for (const unit of char.toUpperCase()) {
        for (let k = 0; k < unit.length; k++) {
          norm.push(unit[k]);
          from.push(at);
          to.push(next);
        }
      }
    }
    at = next;
  }
  while (norm.length && norm[norm.length - 1] === ' ') {
    norm.pop();
    from.pop();
    to.pop();
  }
  const base = norm.length - replay.length;
  if (base < 0 || norm.slice(base).join('') !== replay) return null;
  return { start: from[base + index], end: to[base + end - 1] };
}

/**
 * The replayed character in the last line of a display (the replay button always plays the end of the last
 * line): the line's index and the range inside its text. The last line is cut after its last non-blank
 * newline, like `DisplayBuffer.lastLine`.
 */
export function replayMarkInLines(
  lines: readonly { text: string }[], cursor: ReplayCursor | null,
): { line: number; start: number; end: number } | null {
  if (!cursor || !lines.length) return null;
  const line = lines.length - 1;
  const text = lines[line].text;
  let tail = text.length;
  while (tail > 0 && /\s/.test(text[tail - 1])) tail--;
  if (tail === 0) return null;
  const from = text.lastIndexOf('\n', tail - 1) + 1;
  const range = replayMarkRange(text.slice(from, tail), cursor.text, cursor.index, cursor.end);
  return range && { line, start: from + range.start, end: from + range.end };
}
