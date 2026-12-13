/**
 * Morse Code Studio
 */

/**
 * The rules of the keyboard shortcuts (pure, no Angular): which key combinations may be mapped to an action and,
 * when one may not, why and where it is already used. A shortcut must never take a key that is typed by the keyboard
 * encoder, keyed by the Keyboard Keyer, used by the app's own dialogs, or normally expected to do something else in
 * the browser or the operating system. The editor shows the message; the runtime checks the same rules again so an
 * imported preset can never take such a key.
 */

/** A key press as the rules see it: `KeyboardEvent.code` plus the modifier flags */
export interface ShortcutKeys {
  code: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  /** Windows / Command key; never stored, so a stored shortcut has none */
  meta?: boolean;
  /** AltGr is held (it reports Ctrl and Alt together on Windows) */
  altGraph?: boolean;
}

export function keysFromEvent(event: KeyboardEvent): ShortcutKeys {
  return {
    code: event.code, ctrl: event.ctrlKey, alt: event.altKey, shift: event.shiftKey, meta: event.metaKey,
    altGraph: event.getModifierState?.('AltGraph') ?? false,
  };
}

/** True for a code that is only a modifier (or a lock key), which cannot be a shortcut on its own */
export function isModifierCode(code: string): boolean {
  return /^(Control|Alt|Shift|Meta|OS)(Left|Right)$/.test(code) || /^(CapsLock|NumLock|ScrollLock|Fn|FnLock)$/.test(code);
}

const KEY_NAMES: Record<string, string> = {
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Backquote: '`', Backslash: '\\',
  Slash: '/', Period: '.', Comma: ',', Minus: '-', Equal: '=', IntlBackslash: '\\',
  Escape: 'Esc', Enter: 'Enter', NumpadEnter: 'Num Enter', Space: 'Space', Tab: 'Tab',
  Backspace: 'Backspace', Delete: 'Delete', PageUp: 'Page Up', PageDown: 'Page Down',
  NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .',
};

/** Readable name of a key code ("KeyM" -> "M", "ArrowUp" -> "↑") */
export function formatShortcutKey(code: string): string {
  if (KEY_NAMES[code]) return KEY_NAMES[code];
  return code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
}

/** "Alt+M" */
export function formatShortcut(keys: ShortcutKeys): string {
  if (!keys.code) return '(none)';
  const parts = [keys.ctrl ? 'Ctrl' : '', keys.alt ? 'Alt' : '', keys.shift ? 'Shift' : ''].filter(Boolean);
  return [...parts, isModifierCode(keys.code) ? keys.code.replace(/(Left|Right)$/, '') : formatShortcutKey(keys.code)].join('+');
}

/** What Ctrl+letter does in browsers and text fields */
const CTRL_LETTER: Record<string, string> = {
  A: 'selecting all', B: 'bold, or the bookmarks sidebar in Firefox', C: 'copying', D: 'bookmarking the page',
  E: 'the search or address bar', F: 'finding text in the page', G: 'finding the next match', H: 'the history',
  I: 'italic, or page info', J: 'the downloads', K: 'the search bar', L: 'the address bar', M: 'muting the tab',
  N: 'opening a new window', O: 'opening a file', P: 'printing', Q: 'quitting the browser', R: 'reloading the page',
  S: 'saving the page', T: 'opening a new tab', U: 'viewing the page source', V: 'pasting', W: 'closing the tab',
  X: 'cutting', Y: 'redoing', Z: 'undoing',
};

/** What Alt+letter does on Windows and Linux (menus and the address bar) */
const ALT_LETTER: Record<string, string> = {
  D: 'the address bar', E: 'the browser menu (Chrome, Edge) or the Edit menu (Firefox)',
  F: 'the browser menu (Chrome, Edge) or the File menu (Firefox)', H: 'the Help menu (Firefox)',
  S: 'the History menu (Firefox)', T: 'the Tools menu (Firefox)', V: 'the View menu (Firefox)',
  B: 'the Bookmarks menu (Firefox)',
};

/** What a function key does in the app or the browser */
const FUNCTION_KEY: Record<string, string> = {
  F1: "the app's own Help", F3: 'finding text in the page', F5: 'reloading the page', F6: 'moving focus to the address bar',
  F7: 'caret browsing', F10: 'the browser menu bar (Shift+F10 opens a context menu)', F11: 'browser full screen',
  F12: 'the developer tools',
};

type Kind = 'letter' | 'digit' | 'punct' | 'numpad' | 'function' | 'nav' | 'special' | 'system' | 'unknown';

const PUNCT = new Set([
  'Minus', 'Equal', 'BracketLeft', 'BracketRight', 'Backslash', 'Semicolon', 'Quote', 'Backquote', 'Comma',
  'Period', 'Slash', 'IntlBackslash', 'IntlRo', 'IntlYen', 'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide',
]);
const NAV = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']);
const SPECIAL = new Set(['Escape', 'Enter', 'NumpadEnter', 'Tab', 'Backspace', 'Delete', 'Space', 'Insert']);

function kindOf(code: string): Kind {
  if (/^Key[A-Z]$/.test(code)) return 'letter';
  if (/^Digit[0-9]$/.test(code)) return 'digit';
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(code)) return 'function';
  if (/^Numpad[0-9]$/.test(code) || code === 'NumpadDecimal') return 'numpad';
  if (PUNCT.has(code)) return 'punct';
  if (NAV.has(code)) return 'nav';
  if (SPECIAL.has(code)) return 'special';
  if (/^(Media|Audio|Launch|Browser|Volume|Eject|Power|Sleep|WakeUp|ContextMenu|PrintScreen|Pause|Help|Lang)/.test(code)) return 'system';
  return 'unknown';
}

/**
 * Why `keys` cannot be a shortcut, with where it is already used, or '' when it is fine.
 * The text starts with the shortcut's name, so it reads as one message on its own.
 */
export function shortcutProblem(keys: ShortcutKeys): string {
  const reason = problemReason(keys);
  if (!reason) return '';
  const name = formatShortcut(keys);
  const alternative = { code: keys.code, ctrl: false, alt: true, shift: false };
  const suggestion = !keys.meta && kindOf(keys.code) !== 'unknown' && !isModifierCode(keys.code) && !problemReason(alternative)
    ? ` Try ${formatShortcut(alternative)} instead.` : '';
  return `${name} cannot be used: ${reason}${suggestion}`;
}

/** Shortcuts use Alt or Ctrl+Alt (plain function keys need no modifier) */
const ONLY_ALT = 'Shortcuts use Alt or Ctrl+Alt. Shift switches the keyboard language on many systems (for example English to Greek), and Ctrl on its own is what browsers use for their own shortcuts.';

/** What Ctrl+Alt+key does on Linux and Windows desktops (the key reaches the page on others) */
const CTRL_ALT_KEY: Record<string, string> = {
  ArrowUp: 'switches workspace on many Linux desktops', ArrowDown: 'switches workspace on many Linux desktops',
  ArrowLeft: 'switches workspace on many Linux desktops', ArrowRight: 'switches workspace on many Linux desktops',
  KeyT: 'opens a terminal on many Linux desktops', KeyL: 'locks the screen on many Linux desktops',
  KeyD: 'shows the desktop on many systems', Delete: 'is the Windows security screen and logs out on Linux',
  Backspace: 'restarts the display server on some Linux systems',
};

function problemReason(k: ShortcutKeys): string {
  const reason = keyReason(k);
  if (reason) return reason;
  return k.shift || (k.ctrl && !k.alt) ? ONLY_ALT : '';
}

function keyReason(k: ShortcutKeys): string {
  if (!k.code) return 'press the key combination you want to use.';
  if (isModifierCode(k.code)) return 'a shortcut needs a key as well as Alt.';
  if (k.meta) {
    return 'combinations with the Windows or Command key belong to the operating system and the browser (for example Win+D, Cmd+Q, Cmd+Tab).';
  }
  if (k.altGraph) {
    return 'this keyboard layout turns it into AltGr, which types characters such as @, € and { instead of acting as a modifier.';
  }
  const ctrlAlt = k.ctrl && k.alt;
  if (ctrlAlt && CTRL_ALT_KEY[k.code]) return `Ctrl+Alt+${formatShortcutKey(k.code)} ${CTRL_ALT_KEY[k.code]}.`;
  if (ctrlAlt && kindOf(k.code) === 'function') return 'Ctrl+Alt with a function key switches to a text console on Linux.';
  const ctrlOnly = k.ctrl && !k.alt;
  const altOnly = k.alt && !k.ctrl && !k.shift;
  const plain = !k.ctrl && !k.alt;
  const kind = kindOf(k.code);
  const letter = k.code.replace(/^Key/, '');
  switch (kind) {
    case 'letter':
      if (plain) {
        return k.shift
          ? 'Shift+letter types a capital letter in the keyboard encoder.'
          : `letters are Morse characters: ${letter} is typed by the keyboard encoder and can be keyed by the Keyboard Keyer.`;
      }
      if (ctrlOnly && !k.shift) return `the browser and text fields already use it for ${CTRL_LETTER[letter]}.`;
      if (ctrlOnly && k.shift) {
        return 'browsers use almost every Ctrl+Shift+letter (developer tools, private windows, reopening tabs, bookmarks) and text fields use some for redo and paste without formatting.';
      }
      if (altOnly && ALT_LETTER[letter]) return `on Windows and Linux Alt+${letter} opens ${ALT_LETTER[letter]}.`;
      return '';
    case 'digit':
      if (plain) {
        return k.shift
          ? 'Shift+digit types a symbol in the keyboard encoder.'
          : 'digits are Morse characters, typed by the keyboard encoder and keyed by the Keyboard Keyer.';
      }
      if (ctrlOnly && !k.shift) {
        return k.code === 'Digit0'
          ? 'the browser uses Ctrl+0 to reset the page zoom.'
          : 'the browser uses Ctrl+1 to Ctrl+9 to switch to a tab.';
      }
      if (altOnly) return 'Firefox, and Chrome on Linux, use Alt+1 to Alt+9 to switch to a tab.';
      return '';
    case 'punct':
      if (plain) {
        return k.shift
          ? 'Shift+key types a symbol in the keyboard encoder.'
          : 'punctuation is typed by the keyboard encoder, and several marks are Morse characters.';
      }
      if (ctrlOnly && ['Minus', 'Equal', 'NumpadAdd', 'NumpadSubtract'].includes(k.code)) return 'the browser uses Ctrl with + and - to zoom the page.';
      if (altOnly && k.code === 'Backquote') return 'Alt+` switches between the windows of an app on many Linux desktops.';
      return '';
    case 'numpad':
      return 'the numeric keypad types digits in the keyboard encoder, and Alt+keypad types characters by code on Windows.';
    case 'function': {
      if (FUNCTION_KEY[k.code]) return `${k.code} is used for ${FUNCTION_KEY[k.code]}.`;
      if (k.code === 'F4' && k.ctrl) return 'Ctrl+F4 closes the browser tab.';
      if (k.code === 'F4' && k.alt) return 'Alt+F4 closes the window.';
      if (altOnly) return 'window managers use Alt with the function keys (Alt+F4 closes the window, Alt+F7 and Alt+F8 move and resize it, Alt+F2 opens the run dialog).';
      return '';
    }
    case 'nav':
      if (ctrlOnly) return 'Ctrl with the arrow, Home, End and Page keys moves or selects by word and switches browser tabs.';
      if (k.alt) {
        return altOnly && ['ArrowLeft', 'ArrowRight', 'Home'].includes(k.code)
          ? 'Alt+Left, Alt+Right and Alt+Home are the browser\'s Back, Forward and Home page.'
          : '';
      }
      return 'the arrow, Home, End and Page keys move the text cursor and scroll the page (with Shift they select text).';
    case 'special':
      return specialReason(k.code);
    case 'system':
      return 'it is a system or media key. Media keys have their own setting: Settings → Other → Media Controls.';
    default:
      return 'this key is not supported for shortcuts.';
  }
}

function specialReason(code: string): string {
  switch (code) {
    case 'Escape': return 'Escape closes dialogs, stops a message that is sending and leaves Vintage look.';
    case 'Enter':
    case 'NumpadEnter': return 'Enter sends the text in the box, starts and pauses practice, and activates buttons.';
    case 'Tab': return 'Tab moves between buttons and fields, and Ctrl+Tab switches browser tabs.';
    case 'Backspace':
    case 'Delete': return 'it edits text (and Ctrl+Shift+Delete clears browsing data in the browser).';
    case 'Space': return 'Space is the default straight key of the Keyboard Keyer, and Alt+Space opens the window menu on Windows.';
    default: return 'it toggles overwrite mode or pastes (Shift+Insert) in text fields.';
  }
}

/** A shortcut as the conflict check needs it */
export interface ShortcutLike {
  action: string;
  code: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
}

/** A Keyboard Keyer mapping as the conflict check needs it */
export interface KeyerKeys {
  enabled: boolean;
  mode: string;
  keyCode: string;
  dahKeyCode: string;
}

const MODIFIER_FAMILY: Record<string, 'ctrl' | 'alt' | 'shift'> = {
  ControlLeft: 'ctrl', ControlRight: 'ctrl', AltLeft: 'alt', AltRight: 'alt', ShiftLeft: 'shift', ShiftRight: 'shift',
};

/**
 * Why `keys` clashes with something the user has set up: another shortcut with the same keys, or a modifier that the
 * Keyboard Keyer uses as a key (pressing it with another key would key it). '' when there is no clash.
 * `labelOf` names an action; `skip` is the index of the shortcut being edited.
 */
export function shortcutConflict(
  keys: ShortcutKeys, shortcuts: readonly ShortcutLike[], skip: number,
  keyerEnabled: boolean, keyerMappings: readonly KeyerKeys[], labelOf: (action: string) => string,
): string {
  const name = formatShortcut(keys);
  for (let i = 0; i < shortcuts.length; i++) {
    const other = shortcuts[i];
    if (i === skip) continue;
    if (other.code === keys.code && other.ctrl === keys.ctrl && other.alt === keys.alt && other.shift === keys.shift) {
      return `${name} is already used by shortcut #${i + 1} (${labelOf(other.action)}). Use a different combination.`;
    }
  }
  if (keyerEnabled) {
    for (let i = 0; i < keyerMappings.length; i++) {
      const m = keyerMappings[i];
      if (!m.enabled) continue;
      for (const code of m.mode === 'paddle' ? [m.keyCode, m.dahKeyCode] : [m.keyCode]) {
        const family = MODIFIER_FAMILY[code];
        if (family && keys[family]) {
          return `${name} cannot be used: Keyboard Keyer mapping #${i + 1} uses ${formatShortcutKey(code.replace(/(Left|Right)$/, '')).replace('Control', 'Ctrl')} as a key, so pressing it with another key would key that mapping.`;
        }
      }
    }
  }
  return '';
}
