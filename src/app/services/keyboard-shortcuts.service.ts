/**
 * Morse Code Studio
 */

import { Injectable, NgZone, OnDestroy, effect, inject } from '@angular/core';
import { REPEATING_ACTIONS, ShortcutAction } from '../components/settings-items/keyboard-shortcuts/keyboard-shortcuts-item.model';
import { keysFromEvent, shortcutProblem } from './keyboard-shortcut-rules';
import { SettingsService } from './settings.service';

/**
 * Keyboard Shortcuts (Settings → Other): while the switch is on, a key combination from the list does its action.
 * The listener sits on the document in the capture phase, so a matched combination is taken before the keyboard
 * keyer, the typing box or the browser see it. The app registers one handler (`AppComponent.onShortcut()`) that
 * returns true when it took the key; only then is the key consumed, so with a dialog open the key does what it
 * normally does. Every stored shortcut is checked against the same rules as the editor (`shortcutProblem()`), so a
 * preset or file can never claim a typed or browser key.
 */
@Injectable({ providedIn: 'root' })
export class KeyboardShortcutsService implements OnDestroy {
  private readonly settings = inject(SettingsService);
  private readonly zone = inject(NgZone);
  private handler: ((action: ShortcutAction) => boolean) | null = null;
  private listening = false;
  private lastTaken = '';

  private readonly follow = effect(() => {
    const on = this.settings.settings().keyboardShortcutsEnabled;
    if (on === this.listening) return;
    this.listening = on;
    if (on) this.zone.runOutsideAngular(() => document.addEventListener('keydown', this.onKeydown, true));
    else document.removeEventListener('keydown', this.onKeydown, true);
  });

  /** The app's action runner: returns true when it carried the action out (or deliberately took the key) */
  register(handler: (action: ShortcutAction) => boolean): void {
    this.handler = handler;
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing || !this.handler) return;
    const keys = keysFromEvent(event);
    const found = this.settings.settings().keyboardShortcuts.find(s =>
      s.enabled && s.code === event.code && s.ctrl === keys.ctrl && s.alt === keys.alt && s.shift === keys.shift);
    if (!found || shortcutProblem(keys)) return;
    if (event.repeat && !REPEATING_ACTIONS.includes(found.action)) {
      // A held key must not toggle again, but a key we took stays ours until it is released
      if (this.lastTaken === event.code) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }
    const handler = this.handler;
    let taken = false;
    this.zone.run(() => { taken = handler(found.action); });
    this.lastTaken = taken ? event.code : '';
    if (taken) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.onKeydown, true);
  }
}
