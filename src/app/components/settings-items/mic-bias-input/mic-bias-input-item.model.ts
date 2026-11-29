/**
 * Morse Code Studio
 */

import { DECODER_SOURCES, DecoderSource, SettingsFieldRules } from '../../../services/settings-common';
import { ItemDescriptor, labelledReview, partDescriptor } from '../item-descriptor';

/** The settings the Mic Bias Input item owns. */
export interface MicBiasInputSettings {
  micBiasInputEnabled: boolean;
  /** Decoder source: which calibration pool the key feeds ('rx' or 'tx') */
  micBiasInputSource: DecoderSource;
  /** Optional display name (e.g. callsign) — triggers line breaks in conversation views */
  micBiasInputName: string;
  /** Optional text colour (CSS colour string) — overrides RX/TX default in fullscreen views */
  micBiasInputColor: string;
}

export const MIC_BIAS_INPUT_DEFAULTS: MicBiasInputSettings = {
  micBiasInputEnabled: false,
  micBiasInputSource: 'tx',
  micBiasInputName: '',
  micBiasInputColor: '',
};

export const MIC_BIAS_INPUT_FIELD_RULES: SettingsFieldRules = {
  enums: { micBiasInputSource: DECODER_SOURCES },
};

const REVIEW_LABELS = {
  micBiasInputEnabled: 'Mic Bias Input',
  micBiasInputSource: 'Mic Bias Input source',
  micBiasInputName: 'Mic Bias Input name',
  micBiasInputColor: 'Mic Bias Input colour',
};

/** What the Mic Bias Input item edits and says in a review. */
export const MIC_BIAS_INPUT_DESCRIPTOR: ItemDescriptor = {
  id: 'mic-bias-input',
  keys: ['micBiasInputEnabled', 'micBiasInputSource', 'micBiasInputName', 'micBiasInputColor'],
  validate: () => [],
  review: labelledReview(REVIEW_LABELS),
};

/** The direction (RX or TX) on its own wizard step. */
export const MIC_BIAS_INPUT_SOURCE_DESCRIPTOR = partDescriptor('mic-bias-input-source', ['micBiasInputSource'], REVIEW_LABELS);

/** The name and colour on their own wizard step. */
export const MIC_BIAS_INPUT_IDENTITY_DESCRIPTOR = partDescriptor('mic-bias-input-identity', ['micBiasInputName', 'micBiasInputColor'], REVIEW_LABELS);
