/**
 * Morse Code Studio
 */

const MAX_STOPS = 50;

/**
 * The scroll positions a reader jumped away from inside a long document (Help, Symbols Reference):
 * following a contents entry or a link remembers where the reader was, and the browser Back
 * button returns to that place before it closes the dialog.
 */
export class ScrollTrail {
  private readonly stops: number[] = [];

  /** True when Back has a previous scroll position to return to. */
  get canGoBack(): boolean {
    return this.stops.length > 0;
  }

  /** Remember the current position of `scroller` before jumping somewhere else. */
  remember(scroller: HTMLElement): void {
    const top = scroller.scrollTop;
    if (Math.abs(top - (this.stops[this.stops.length - 1] ?? Number.NEGATIVE_INFINITY)) < 4) return;
    this.stops.push(top);
    if (this.stops.length > MAX_STOPS) this.stops.shift();
  }

  /** Scroll `scroller` back to the last remembered position. Returns false when there is none. */
  back(scroller: HTMLElement): boolean {
    const top = this.stops.pop();
    if (top === undefined) return false;
    scroller.scrollTo({ top, behavior: 'smooth' });
    return true;
  }
}
