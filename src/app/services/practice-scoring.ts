/**
 * Morse Code Studio
 */

/** Per-character feedback entry after a round completes */
export interface PracticeFeedback {
  /** The reference character */
  ref: string;
  /** 'correct' | 'incorrect' | 'missed' */
  result: 'correct' | 'incorrect' | 'missed';
}

/** The scoring of a typed text against its reference, and where each typed character sits under the reference. */
export interface PracticeAlignment {
  feedback: PracticeFeedback[];
  /**
   * What was typed under each reference character, in step with `feedback`: the matching character, the wrong
   * one typed in its place, or nothing for a missed one. Extra characters typed between two right ones are
   * dropped once the typing is back in step; extras at the very end stay on the last character.
   */
  typedUnder: string[];
}

/**
 * Compute per-character feedback by aligning the typed or keyed text to the
 * reference text with the fewest mistakes (edit distance: a wrong, missed or extra character each count one).
 * Spaces are treated as regular characters: the user must enter them to get
 * a correct match.
 */
export function computePracticeFeedback(reference: string, typed: string): PracticeFeedback[] {
  return alignPractice(reference, typed).feedback;
}

/**
 * The same alignment as `computePracticeFeedback`, with the typed characters placed under the reference ones.
 *
 * A learner who typed no space at all is aligned on the reference without its gaps, so a gap never takes a
 * character that was meant for the next group (as the live placing does, see `TypedPlacer`): the gaps stay
 * empty and the typing lines up with the characters.
 */
export function alignPractice(reference: string, typed: string): PracticeAlignment {
  const ref = reference.toUpperCase();
  const usr = typed.toUpperCase();
  if (!ref.includes(' ') || usr.includes(' ')) return alignText(ref, usr);

  const letters = ref.replace(/ /g, '');
  if (!letters) return alignText(ref, usr);
  const inner = alignText(letters, usr);
  const feedback: PracticeFeedback[] = [];
  const typedUnder: string[] = [];
  let k = 0;
  for (const c of ref) {
    if (c === ' ') {
      feedback.push({ ref: c, result: 'missed' });
      typedUnder.push('');
    } else {
      feedback.push(inner.feedback[k]);
      typedUnder.push(inner.typedUnder[k]);
      k++;
    }
  }
  return { feedback, typedUnder };
}

/** What a wrong character costs in the alignment, and what a missed or an extra one costs */
const WRONG_COST = 3;
const SKIP_COST = 2;

function alignText(ref: string, usr: string): PracticeAlignment {
  // Edit distance over the ends of both texts: cost[i][j] is the price of the mistakes needed to turn usr[j..]
  // into ref[i..]. A wrong letter (3) is cheaper than a missed one plus an extra one (2 + 2), so a single slip
  // never shifts the rest; but two wrong letters (6) cost more than one miss plus one extra (4) that lets the
  // letters between them match, so the reading with more right letters wins when the mistake count is the same.
  const m = ref.length;
  const n = usr.length;
  const cost: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m; i >= 0; i--) {
    for (let j = n; j >= 0; j--) {
      if (i === m) cost[i][j] = (n - j) * SKIP_COST;
      else if (j === n) cost[i][j] = (m - i) * SKIP_COST;
      else {
        cost[i][j] = Math.min(
          cost[i + 1][j + 1] + (ref[i] === usr[j] ? 0 : WRONG_COST),
          cost[i + 1][j] + SKIP_COST,
          cost[i][j + 1] + SKIP_COST,
        );
      }
    }
  }

  // Walk forward along a cheapest path. Among equally cheap ones a match comes first, then a wrong character,
  // then a miss, then an extra character: typing that follows the challenge from its start lines up under its
  // first characters (walking back from the end would pick the last occurrence of a repeated letter, as in Koch groups).
  // Extra characters in the middle are dropped; what is typed after the last reference character stays on it.
  const feedback: PracticeFeedback[] = [];
  const typedUnder: string[] = [];
  let i = 0;
  let j = 0;
  while (i < m) {
    if (j < n && cost[i][j] === cost[i + 1][j + 1] + (ref[i] === usr[j] ? 0 : WRONG_COST)) {
      feedback.push({ ref: ref[i], result: ref[i] === usr[j] ? 'correct' : 'incorrect' });
      typedUnder.push(usr[j]);
      i++;
      j++;
    } else if (cost[i][j] === cost[i + 1][j] + SKIP_COST) {
      feedback.push({ ref: ref[i], result: 'missed' });
      typedUnder.push('');
      i++;
    } else {
      j++;
    }
  }
  if (m > 0 && j < n) typedUnder[m - 1] += usr.slice(j);
  return { feedback, typedUnder };
}

/** Accuracy percentage (correct / total reference chars, ignoring spaces) */
export function practiceAccuracy(feedback: PracticeFeedback[]): number {
  if (feedback.length === 0) return 0;
  const chars = feedback.filter(f => f.ref !== ' ');
  if (chars.length === 0) return 0;
  const correct = chars.filter(f => f.result === 'correct').length;
  return Math.round((correct / chars.length) * 100);
}

/** What is drawn for the typed text under a reference character: a typed space is only worth showing where no gap was meant. */
export function typedDisplay(typed: string, refChar: string): string {
  let out = '';
  for (const c of typed) out += c === ' ' ? (refChar === ' ' ? '' : '\u00B7') : c;
  return out;
}
