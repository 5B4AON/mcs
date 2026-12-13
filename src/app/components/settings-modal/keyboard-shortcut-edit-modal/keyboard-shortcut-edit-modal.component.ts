/**
 * Morse Code Studio
 */

import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { KeyboardShortcut } from '../../settings-items/keyboard-shortcuts/keyboard-shortcuts-item.model';
import { mappingFieldsDirty } from '../../settings-items/mapping/mapping-dirty';
import { MappingEditDialogComponent } from '../../settings-items/mapping/mapping-edit-dialog/mapping-edit-dialog.component';
import {
  KeyboardShortcutEditSaveEvent, KeyboardShortcutMappingEditorComponent,
} from '../../settings-items/mapping/keyboard-shortcut-mapping-editor/keyboard-shortcut-mapping-editor.component';
import { KeyerKeys } from '../../../services/keyboard-shortcut-rules';

export type { KeyboardShortcutEditSaveEvent };

/**
 * Popup used by the Keyboard Shortcuts settings card to add or edit one shortcut. It only frames the shared
 * editor (`app-keyboard-shortcut-mapping-editor`) in the common mapping dialog.
 */
@Component({
  selector: 'app-keyboard-shortcut-edit-modal',
  standalone: true,
  imports: [MappingEditDialogComponent, KeyboardShortcutMappingEditorComponent],
  templateUrl: './keyboard-shortcut-edit-modal.component.html',
})
export class KeyboardShortcutEditModalComponent {
  @ViewChild(KeyboardShortcutMappingEditorComponent) private editor?: KeyboardShortcutMappingEditorComponent;

  /** True while the editor's fields differ from the shortcut it opened with (asks before the popup is discarded) */
  readonly dirty = (): boolean => mappingFieldsDirty(this.editor?.fields(), this.mapping);

  @Input() mapping: KeyboardShortcut = { enabled: true, action: 'main-screen', code: '', ctrl: false, alt: true, shift: false };
  @Input() editIndex = -1;
  @Input() allMappings: KeyboardShortcut[] = [];
  @Input() keyerEnabled = false;
  @Input() keyerMappings: KeyerKeys[] = [];

  @Output() saved = new EventEmitter<KeyboardShortcutEditSaveEvent>();
  @Output() cancelled = new EventEmitter<void>();

  /** OK: save only when the editor accepts its fields. */
  save(): void {
    const result = this.editor?.build();
    if (result) this.saved.emit(result);
  }
}
