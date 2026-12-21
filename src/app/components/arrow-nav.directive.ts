/**
 * Morse Code Studio
 */

import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { getFocusableElements } from './modal-accessibility';

const TEXT_TYPES = new Set(['text', 'password', 'url', 'search', 'email', 'tel', 'number', 'date', 'time', 'datetime-local', 'month', 'week']);

/**
 * Put on a dialog or menu so the arrow keys move keyboard focus like Tab does.
 * Up/Left go to the previous control and Down/Right to the next one (wrapping, like the
 * dialog's Tab trap); Home/End jump to the first/last button.
 * A control keeps the arrows it needs: text boxes and sliders keep Left/Right (caret, minus/plus),
 * radio buttons keep their own arrows inside a group and hand over at its edges, and a multi-line
 * text box keeps all of them. Alt, Ctrl, Shift and Meta combinations are never touched, and a
 * handler that already used the key (the Settings tab bar) wins.
 */
@Directive({
  selector: '[appArrowNav]',
  standalone: true,
})
export class ArrowNavDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const key = event.key;
    const vertical = key === 'ArrowUp' || key === 'ArrowDown';
    const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
    const ends = key === 'Home' || key === 'End';
    if (!vertical && !horizontal && !ends) return;

    const target = event.target as HTMLElement | null;
    if (!target || target.isContentEditable || target instanceof HTMLTextAreaElement) return;

    const list = this.navigable();
    const forward = key === 'ArrowDown' || key === 'ArrowRight';
    let from: number;
    if (target === this.host) {
      if (ends) return;
      from = forward ? -1 : 0;
    } else {
      const input = target instanceof HTMLInputElement ? target : null;
      const type = input?.type ?? '';
      const keepsHorizontal = target instanceof HTMLSelectElement || (input !== null && (TEXT_TYPES.has(type) || type === 'range' || type === 'radio'));
      const isButtonLike = !keepsHorizontal;
      if ((horizontal && keepsHorizontal) || (ends && !isButtonLike)) return;

      const rep = input?.type === 'radio' ? this.radioRepresentative(input, list) : target;
      from = list.indexOf(rep);
      if (from < 0) return;
      if (input?.type === 'radio') {
        // Inside the group the arrows pick the next radio; only its edges hand focus over.
        const group = this.radioGroup(input);
        const edge = forward ? group[group.length - 1] : group[0];
        if (input !== edge) return;
      }
    }

    const count = list.length;
    if (count === 0) return;
    let next: number;
    if (key === 'Home') next = 0;
    else if (key === 'End') next = count - 1;
    else next = forward ? (from + 1) % count : (from - 1 + count) % count;

    event.preventDefault();
    list[next]?.focus();
  }

  /** Focusable controls in Tab order, with each radio group reduced to the one Tab would stop at. */
  private navigable(): HTMLElement[] {
    const seen = new Set<string>();
    return getFocusableElements(this.host).filter(element => {
      if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || !element.name) return true;
      if (seen.has(element.name)) return false;
      seen.add(element.name);
      return true;
    }).map(element => this.radioRepresentative(element, null));
  }

  private radioGroup(radio: HTMLInputElement): HTMLInputElement[] {
    if (!radio.name) return [radio];
    return Array.from(this.host.querySelectorAll<HTMLInputElement>('input[type="radio"]'))
      .filter(r => r.name === radio.name && !r.disabled && r.getClientRects().length > 0);
  }

  /** The checked radio of a group, or its first one when none is checked. */
  private radioRepresentative(element: HTMLElement, list: HTMLElement[] | null): HTMLElement {
    if (!(element instanceof HTMLInputElement) || element.type !== 'radio') return element;
    const group = this.radioGroup(element);
    const rep = group.find(r => r.checked) ?? group[0] ?? element;
    return list && !list.includes(rep) ? element : rep;
  }
}
