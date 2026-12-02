/**
 * Morse Code Studio
 */

import { OUTPUT_FORWARDS, OutputForward, SettingsFieldRules } from '../../../services/settings-common';
import { ItemDescriptor, labelledReview } from '../item-descriptor';

/** Which light the Flashlight Output flashes: the phone's rear flashlight or the whole screen (never both). */
export const FLASHLIGHT_METHODS = ['torch', 'screen'] as const;
export type FlashlightMethod = typeof FLASHLIGHT_METHODS[number];

/** The settings the Flashlight Output item owns. */
export interface FlashlightSettings {
  /** Flash a light while the key is down */
  flashlightEnabled: boolean;
  flashlightForward: OutputForward;
  flashlightMethod: FlashlightMethod;
  /** The rear flashlight is switched this many ms before its sound, to make up for the camera's delay */
  flashlightLeadMs: number;
}

export const FLASHLIGHT_DEFAULTS: FlashlightSettings = {
  flashlightEnabled: false,
  flashlightForward: 'both',
  flashlightMethod: 'screen',
  flashlightLeadMs: 150,
};

export const FLASHLIGHT_FIELD_RULES: SettingsFieldRules = {
  enums: { flashlightForward: OUTPUT_FORWARDS, flashlightMethod: FLASHLIGHT_METHODS },
  ranges: { flashlightLeadMs: [0, 300] },
  integers: ['flashlightLeadMs'],
};

/** What the Flashlight item edits and says in a review. */
export const FLASHLIGHT_DESCRIPTOR: ItemDescriptor = {
  id: 'flashlight',
  keys: ['flashlightEnabled', 'flashlightForward', 'flashlightMethod', 'flashlightLeadMs'],
  validate: () => [],
  review: labelledReview({
    flashlightEnabled: 'Flashlight output',
    flashlightForward: 'Flashlight active on',
    flashlightMethod: 'Flashlight method',
    flashlightLeadMs: 'Rear flashlight advance (ms)',
  }, (key, value) => {
    if (key === 'flashlightMethod') return value === 'torch' ? 'Rear flashlight' : 'Whole screen';
    return typeof value === 'boolean' ? (value ? 'On' : 'Off') : String(value);
  }),
};
