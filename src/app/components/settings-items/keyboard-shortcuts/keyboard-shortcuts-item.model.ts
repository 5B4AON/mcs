/**
 * Morse Code Studio
 */

import { SettingsFieldRules } from '../../../services/settings-common';
import { ItemDescriptor, labelledReview } from '../item-descriptor';

/** Everything a keyboard shortcut can do. The order is the order of the action list in the editor. */
export const SHORTCUT_ACTIONS = [
  'main-screen', 'full-screen', 'full-screen-lens', 'fullscreen-key-type', 'vintage',
  'text-bigger', 'text-smaller', 'touch-key-toggle',
  'typing-speed-up', 'typing-speed-down', 'keyer-speed-up', 'keyer-speed-down',
  'replay-word', 'clear-all',
] as const;

export type ShortcutAction = typeof SHORTCUT_ACTIONS[number];

/** Short names shown in the action list and in the rows */
export const SHORTCUT_ACTION_LABELS: Record<ShortcutAction, string> = {
  'main-screen': 'Main screen',
  'full-screen': 'Full screen',
  'full-screen-lens': 'Full screen with Lens',
  'fullscreen-key-type': 'Full screen: Key / Type',
  'vintage': 'Vintage look',
  'text-bigger': 'Text bigger',
  'text-smaller': 'Text smaller',
  'touch-key-toggle': 'Touch keyer: Key / Paddle',
  'typing-speed-up': 'Typing speed faster',
  'typing-speed-down': 'Typing speed slower',
  'keyer-speed-up': 'Keyer speed faster',
  'keyer-speed-down': 'Keyer speed slower',
  'replay-word': 'Replay last word',
  'clear-all': 'Clear all text',
};

/** One-line explanation of each action, shown under the list in the editor */
export const SHORTCUT_ACTION_HINTS: Record<ShortcutAction, string> = {
  'main-screen': 'Leaves the full screen.',
  'full-screen': 'Opens the full screen with Lens off.',
  'full-screen-lens': 'Opens the full screen with Lens on.',
  'fullscreen-key-type': 'In the full screen, switches between Key and Type.',
  'vintage': 'Opens the full screen in Vintage look, with no question.',
  'text-bigger': 'In the full screen, one step bigger (hold the keys to repeat).',
  'text-smaller': 'In the full screen, one step smaller (hold the keys to repeat).',
  'touch-key-toggle': 'Switches the main-screen touch keyer between the straight key and the paddles.',
  'typing-speed-up': 'Keyboard encoder speed, one WPM faster per press.',
  'typing-speed-down': 'Keyboard encoder speed, one WPM slower per press.',
  'keyer-speed-up': 'Keyer speed, one WPM faster per press.',
  'keyer-speed-down': 'Keyer speed, one WPM slower per press.',
  'replay-word': 'Plays the last word again, like the replay button.',
  'clear-all': 'Clears all input and output text at once, with no question.',
};

/** Actions that make sense to repeat while the keys are held */
export const REPEATING_ACTIONS: readonly ShortcutAction[] = [
  'text-bigger', 'text-smaller', 'typing-speed-up', 'typing-speed-down', 'keyer-speed-up', 'keyer-speed-down',
];

/** One keyboard shortcut: a key (`KeyboardEvent.code`) with its modifiers, and what it does */
export interface KeyboardShortcut {
  enabled: boolean;
  action: ShortcutAction;
  /** KeyboardEvent.code of the key ('' until one is detected) */
  code: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
}

/** The settings the Keyboard Shortcuts item owns. */
export interface KeyboardShortcutsSettings {
  /** Master switch: off, no shortcut does anything */
  keyboardShortcutsEnabled: boolean;
  keyboardShortcuts: KeyboardShortcut[];
}

function shortcut(action: ShortcutAction, code: string): KeyboardShortcut {
  return { enabled: true, action, code, ctrl: false, alt: true, shift: false };
}

/**
 * Alt alone: Shift would switch the keyboard language on many systems. The letters browsers keep for their menus
 * (Alt+F, Alt+E, Alt+D, ...) are not used.
 */
export const KEYBOARD_SHORTCUTS_DEFAULT_LIST: readonly KeyboardShortcut[] = [
  shortcut('main-screen', 'KeyM'),
  shortcut('full-screen', 'KeyX'),
  shortcut('full-screen-lens', 'KeyL'),
  shortcut('fullscreen-key-type', 'KeyK'),
  shortcut('vintage', 'KeyO'),
  shortcut('text-bigger', 'ArrowUp'),
  shortcut('text-smaller', 'ArrowDown'),
  shortcut('touch-key-toggle', 'KeyP'),
  shortcut('typing-speed-up', 'Equal'),
  shortcut('typing-speed-down', 'Minus'),
  shortcut('keyer-speed-up', 'Period'),
  shortcut('keyer-speed-down', 'Comma'),
  shortcut('replay-word', 'KeyR'),
  shortcut('clear-all', 'KeyC'),
];

export const KEYBOARD_SHORTCUTS_DEFAULTS: KeyboardShortcutsSettings = {
  keyboardShortcutsEnabled: false,
  keyboardShortcuts: KEYBOARD_SHORTCUTS_DEFAULT_LIST.map(s => ({ ...s })),
};

export const KEYBOARD_SHORTCUTS_FIELD_RULES: SettingsFieldRules = {
  enums: { 'keyboardShortcuts[].action': SHORTCUT_ACTIONS },
};

/** What the Keyboard Shortcuts item (master switch) edits and says in a review. The list has its own descriptor. */
export const KEYBOARD_SHORTCUTS_DESCRIPTOR: ItemDescriptor = {
  id: 'keyboard-shortcuts',
  keys: ['keyboardShortcutsEnabled'],
  validate: () => [],
  review: labelledReview({ keyboardShortcutsEnabled: 'Keyboard shortcuts' }),
};
