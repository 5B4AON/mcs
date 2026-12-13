/**
 * Morse Code Studio
 */

import { Component, Input, computed, inject } from '@angular/core';
import { ConfirmService } from '../../../services/confirm.service';
import { formatShortcut, shortcutProblem } from '../../../services/keyboard-shortcut-rules';
import { KeyboardShortcutEditModalComponent, KeyboardShortcutEditSaveEvent } from '../../settings-modal/keyboard-shortcut-edit-modal/keyboard-shortcut-edit-modal.component';
import { HelpLinkButtonComponent } from '../help-link-button/help-link-button.component';
import { ItemShellComponent } from '../item-shell/item-shell.component';
import { MappingListComponent } from '../mapping/mapping-list/mapping-list.component';
import { SETTINGS_SCOPE } from '../settings-scope';
import {
  KEYBOARD_SHORTCUTS_DEFAULT_LIST, KeyboardShortcut, SHORTCUT_ACTION_LABELS, ShortcutAction,
} from './keyboard-shortcuts-item.model';

const NEW_SHORTCUT: KeyboardShortcut = { enabled: true, action: 'main-screen', code: '', ctrl: false, alt: true, shift: false };

/**
 * Settings item — Keyboard Shortcuts.
 *
 * A master switch (off by default) and a list of shortcuts, each a key combination that does one action (switch
 * screens, text size, speeds, …) with no question. Add, edit and delete work like the other mapping lists; the edit
 * popup records the combination with a Detect button and refuses combinations that are typed, keyed or used by the
 * browser (`keyboard-shortcut-rules.ts`). The shortcuts run in `KeyboardShortcutsService` and
 * `AppComponent.onShortcut()`.
 */
@Component({
  selector: 'app-keyboard-shortcuts-item',
  standalone: true,
  imports: [ItemShellComponent, MappingListComponent, KeyboardShortcutEditModalComponent, HelpLinkButtonComponent],
  templateUrl: './keyboard-shortcuts-item.component.html',
  styles: [':host { display: contents; }'],
})
export class KeyboardShortcutsItemComponent {
  /** Card look (Settings) or flat look (wizard step) */
  @Input() mode: 'card' | 'embedded' = 'card';

  readonly scope = inject(SETTINGS_SCOPE);
  private readonly confirm = inject(ConfirmService);

  readonly s = this.scope.value;
  readonly formatShortcut = formatShortcut;

  /** Short name of an action (an unknown one from an old file shows as stored) */
  actionLabel(action: ShortcutAction): string {
    return SHORTCUT_ACTION_LABELS[action] ?? action;
  }

  editIndex = -1;
  editMapping: KeyboardShortcut = { ...NEW_SHORTCUT };
  showEditModal = false;

  /** Stored shortcuts that the rules refuse (for example from an imported file); they do nothing */
  readonly ignored = computed(() => this.s().keyboardShortcuts
    .map((m, i) => ({ index: i + 1, text: m.code ? shortcutProblem(m) : '' }))
    .filter(entry => entry.text));

  onEnabledChange(enabled: boolean): void {
    this.scope.update({ keyboardShortcutsEnabled: enabled });
  }

  onMappingEnabledChange(index: number, checked: boolean): void {
    this.scope.update({
      keyboardShortcuts: this.s().keyboardShortcuts.map((m, i) => i === index ? { ...m, enabled: checked } : m),
    });
  }

  startEdit(index: number): void {
    this.editIndex = index;
    this.editMapping = { ...this.s().keyboardShortcuts[index] };
    this.showEditModal = true;
  }

  addMapping(): void {
    this.editIndex = -1;
    this.editMapping = { ...NEW_SHORTCUT };
    this.showEditModal = true;
  }

  onEditSaved(event: KeyboardShortcutEditSaveEvent): void {
    const list = [...this.s().keyboardShortcuts];
    if (this.editIndex >= 0) list[this.editIndex] = { ...list[this.editIndex], ...event };
    else list.push({ enabled: true, ...event });
    this.scope.update({ keyboardShortcuts: list });
    this.showEditModal = false;
  }

  onEditCancelled(): void {
    this.showEditModal = false;
  }

  /** Delete a mapping from its row (the list has already asked for confirmation) */
  removeMapping(index: number): void {
    this.scope.update({ keyboardShortcuts: this.s().keyboardShortcuts.filter((_, i) => i !== index) });
  }

  async restoreDefaults(): Promise<void> {
    const ok = await this.confirm.ask({
      title: 'Restore default shortcuts?',
      message: 'This replaces the whole list with the default shortcuts (all Alt + a key). Your own shortcuts are removed.',
      confirmLabel: 'Restore',
    });
    if (ok) this.scope.update({ keyboardShortcuts: KEYBOARD_SHORTCUTS_DEFAULT_LIST.map(m => ({ ...m })) });
  }
}
