/**
 * Morse Code Studio
 */

import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  KeyboardShortcut, SHORTCUT_ACTIONS, SHORTCUT_ACTION_HINTS, SHORTCUT_ACTION_LABELS, ShortcutAction,
} from '../../keyboard-shortcuts/keyboard-shortcuts-item.model';
import { KeyerKeys, formatShortcut, isModifierCode, keysFromEvent, shortcutConflict, shortcutProblem } from '../../../../services/keyboard-shortcut-rules';
import { CaptureSlot } from '../capture-slot';
import { DetectButtonComponent } from '../detect-button/detect-button.component';

/** Result of a validated shortcut edit (one shortcut, ready to store). */
export interface KeyboardShortcutEditSaveEvent {
  action: ShortcutAction;
  code: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
}

/**
 * The fields of one keyboard shortcut: the action and the key combination, recorded with the Detect button.
 * A combination that is typed, keyed, used by the app or normally expected to do something else in the browser is
 * refused with a message that says why (`shortcut-rules`). It has no frame of its own: Settings shows it inside a
 * popup (`app-mapping-edit-dialog`). The host calls `build()` when the user confirms.
 */
@Component({
  selector: 'app-keyboard-shortcut-mapping-editor',
  standalone: true,
  imports: [FormsModule, DetectButtonComponent],
  templateUrl: './keyboard-shortcut-mapping-editor.component.html',
  styles: [':host { display: block; }'],
})
export class KeyboardShortcutMappingEditorComponent implements OnChanges, OnDestroy {
  /** The shortcut to start from */
  @Input() mapping: KeyboardShortcut = { enabled: true, action: 'main-screen', code: '', ctrl: false, alt: true, shift: false };

  /** Index of the shortcut being edited (-1 for a new one) */
  @Input() editIndex = -1;

  /** All shortcuts, for duplicate detection */
  @Input() allMappings: KeyboardShortcut[] = [];

  /** The Keyboard Keyer, whose modifier keys cannot be part of a shortcut */
  @Input() keyerEnabled = false;
  @Input() keyerMappings: KeyerKeys[] = [];

  @Input() idPrefix = 'ks';

  readonly actions = SHORTCUT_ACTIONS;
  readonly actionLabels = SHORTCUT_ACTION_LABELS;
  readonly actionHints = SHORTCUT_ACTION_HINTS;

  editAction: ShortcutAction = 'main-screen';
  editCode = '';
  editCtrl = false;
  editAlt = true;
  editShift = false;

  readonly capture = new CaptureSlot<'shortcut'>();

  error = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mapping']) this.load();
  }

  ngOnDestroy(): void {
    this.capture.cancel();
  }

  private load(): void {
    const m = this.mapping;
    this.editAction = m.action;
    this.editCode = m.code;
    this.editCtrl = m.ctrl;
    this.editAlt = m.alt;
    this.editShift = m.shift;
    this.error = '';
  }

  /** The shortcut as it stands now, for the button label */
  get shortcutLabel(): string {
    return this.editCode ? formatShortcut({ code: this.editCode, ctrl: this.editCtrl, alt: this.editAlt, shift: this.editShift }) : 'Detect shortcut';
  }

  /** The fields as they stand now (no validation), to tell whether anything was changed. */
  fields(): KeyboardShortcutEditSaveEvent {
    return { action: this.editAction, code: this.editCode, ctrl: this.editCtrl, alt: this.editAlt, shift: this.editShift };
  }

  /** Put the fields back to the `mapping` input. */
  reset(): void {
    this.capture.cancel();
    this.load();
  }

  /** Wait for the next key combination; plain Escape cancels. A refused combination is explained and not stored. */
  startCapture(): void {
    this.capture.toggle('shortcut', () => {
      const handler = (e: KeyboardEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Escape' && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey) {
          this.capture.cancel();
          return;
        }
        // Wait while only modifiers are down, so Ctrl+Shift+K can be built up
        if (isModifierCode(e.code) || e.repeat) return;
        const keys = keysFromEvent(e);
        this.capture.cancel();
        const problem = shortcutProblem(keys)
          || shortcutConflict(keys, this.allMappings, this.editIndex, this.keyerEnabled, this.keyerMappings, a => SHORTCUT_ACTION_LABELS[a as ShortcutAction] ?? a);
        if (problem) {
          this.error = problem;
          return;
        }
        this.error = '';
        this.editCode = keys.code;
        this.editCtrl = keys.ctrl;
        this.editAlt = keys.alt;
        this.editShift = keys.shift;
      };
      window.addEventListener('keydown', handler, true);
      return () => window.removeEventListener('keydown', handler, true);
    });
  }

  /** Validate the fields; returns the shortcut values, or null with `error` set. */
  build(): KeyboardShortcutEditSaveEvent | null {
    this.capture.cancel();
    if (!this.editCode) {
      this.error = 'Press Detect shortcut, then the key combination you want to use.';
      return null;
    }
    const keys = { code: this.editCode, ctrl: this.editCtrl, alt: this.editAlt, shift: this.editShift };
    const problem = shortcutProblem(keys)
      || shortcutConflict(keys, this.allMappings, this.editIndex, this.keyerEnabled, this.keyerMappings, a => SHORTCUT_ACTION_LABELS[a as ShortcutAction] ?? a);
    if (problem) {
      this.error = problem;
      return null;
    }
    this.error = '';
    return this.fields();
  }
}
