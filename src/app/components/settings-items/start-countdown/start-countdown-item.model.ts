/**
 * Morse Code Studio
 */

import { SettingsFieldRules } from '../../../services/settings-common';
import { ItemDescriptor, labelledReview } from '../item-descriptor';

/** Shortest and longest countdown, in seconds. */
export const START_COUNTDOWN_MIN = 3;
export const START_COUNTDOWN_MAX = 10;

/** The settings the Start Countdown item owns. */
export interface StartCountdownSettings {
  /** Count down on the screen before anything starts playing (Send on Enter, Copy and Send practice) */
  startCountdownEnabled: boolean;
  /** Length of the countdown in seconds (3–10) */
  startCountdownSeconds: number;
  /** Also count down when going on after a pause (otherwise only a fresh start counts down) */
  startCountdownOnResume: boolean;
  /** Also count down before a replay; a paused replay counts down again only with the resume option too */
  startCountdownOnReplay: boolean;
}

export const START_COUNTDOWN_DEFAULTS: StartCountdownSettings = {
  startCountdownEnabled: false,
  startCountdownSeconds: 3,
  startCountdownOnResume: false,
  startCountdownOnReplay: false,
};

export const START_COUNTDOWN_FIELD_RULES: SettingsFieldRules = {
  ranges: { startCountdownSeconds: [START_COUNTDOWN_MIN, START_COUNTDOWN_MAX] },
  integers: ['startCountdownSeconds'],
};

/** What the Start Countdown item edits and says in a review. */
export const START_COUNTDOWN_DESCRIPTOR: ItemDescriptor = {
  id: 'start-countdown',
  keys: ['startCountdownEnabled', 'startCountdownSeconds', 'startCountdownOnResume', 'startCountdownOnReplay'],
  validate: () => [],
  review: labelledReview({
    startCountdownEnabled: 'Start countdown',
    startCountdownSeconds: 'Start countdown length (seconds)',
    startCountdownOnResume: 'Start countdown when resuming after a pause',
    startCountdownOnReplay: 'Start countdown before a replay',
  }),
};
