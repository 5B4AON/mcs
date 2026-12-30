/**
 * Morse Code Studio
 */

import {
  KEY_INPUT_MODES, KeyInputMode, OUTPUT_FORWARDS, OutputForward, PADDLE_MODES, PaddleMode, SettingsFieldRules,
} from '../../../services/settings-common';
import { MIDI_OUTPUT_INPUT_ID } from '../../../services/midi-output-inputs';
import { ItemDescriptor, labelledReview, partDescriptor } from '../item-descriptor';

/** Mode for a MIDI output mapping entry */
export type MidiOutputMode = KeyInputMode;

/** Configuration for a single MIDI output mapping */
export interface MidiOutputMapping {
  enabled: boolean;
  /** MIDI output device ID (empty = any/first available) */
  deviceId: string;
  /** MIDI channel (1-16) */
  channel: number;
  /** Output forwarding mode: which signal source drives this mapping */
  forward: OutputForward;
  /** Mode: straight key or paddle */
  mode: MidiOutputMode;
  /** MIDI note number for straight key, or dit paddle */
  value: number;
  /** MIDI note number for dah paddle (only used when mode is 'paddle', -1 = not assigned) */
  dahValue: number;
  /** Ids of the inputs this output sends (see `midi-output-inputs.ts`); nothing is sent from an input that is not listed */
  inputs: string[];
  /** Ids from `inputs` whose paddle contacts go out as they arrive, without being decoded first (mode 'paddle' only) */
  passthroughInputs: string[];
  /** Paddle mode of the external keyer on this output, for what is decoded and sent again (mode 'paddle' only) */
  paddleMode: PaddleMode;
  /** Speed of the external keyer on this output (mode 'paddle' only); no other speed setting changes it */
  wpm: number;
  /** Shortest gap between words sent to the external keyer, in dits of `wpm` (mode 'paddle' only) */
  wordGap: number;
}

export const PADDLE_MODE_LABELS: Record<PaddleMode, string> = {
  'iambic-b': 'Iambic B', 'iambic-a': 'Iambic A', ultimatic: 'Ultimatic', 'single-lever': 'Single Lever',
};

export const MIDI_OUTPUT_MIN_WPM = 5;
export const MIDI_OUTPUT_MAX_WPM = 50;

/** The standard word gap is 7 dits; a little more keeps words apart on a keyer that runs slightly slow */
export const MIDI_OUTPUT_MIN_WORD_GAP = 7;
export const MIDI_OUTPUT_MAX_WORD_GAP = 10;

/** The fields every new mapping starts with: nothing ticked, nothing passed through */
const NEW_MAPPING_INPUTS = {
  inputs: [] as string[], passthroughInputs: [] as string[], paddleMode: 'iambic-b' as PaddleMode, wpm: 12, wordGap: 8,
};

/** A new mapping, as Settings' "+ Add Mapping" and the wizard create it */
export function newMidiOutputMapping(): MidiOutputMapping {
  return {
    enabled: true, deviceId: '', channel: 1, forward: 'tx', mode: 'straightKey', value: 80, dahValue: -1,
    ...structuredClone(NEW_MAPPING_INPUTS),
  };
}

/**
 * Bring a stored mapping up to date: one saved before the output chose its own inputs starts with nothing ticked
 * (its relay list and "Suppress other inputs" are dropped). Values are not checked here.
 */
export function upgradeMidiOutputMapping(stored: object): MidiOutputMapping {
  const { relayInputIndices, relaySuppressOtherInputs, ...rest } = stored as Record<string, unknown>;
  return { ...structuredClone(NEW_MAPPING_INPUTS), ...rest } as unknown as MidiOutputMapping;
}

/** The settings the MIDI Output item owns. */
export interface MidiOutputSettings {
  midiOutputEnabled: boolean;
  /** Ordered list of MIDI output mappings (straight key / paddle entries) */
  midiOutputMappings: MidiOutputMapping[];
  /** When true, Straight Key mappings ignore the speed text arrived at and use the local encoder speed */
  midiOutputOverrideWpm: boolean;
}

export const MIDI_OUTPUT_DEFAULTS: MidiOutputSettings = {
  midiOutputEnabled: false,
  midiOutputMappings: [
    newMidiOutputMapping(),
    { ...newMidiOutputMapping(), mode: 'paddle', value: 82, dahValue: 84 },
  ],
  midiOutputOverrideWpm: false,
};

export const MIDI_OUTPUT_FIELD_RULES: SettingsFieldRules = {
  enums: {
    'midiOutputMappings[].forward': OUTPUT_FORWARDS,
    'midiOutputMappings[].mode': KEY_INPUT_MODES,
    'midiOutputMappings[].paddleMode': PADDLE_MODES,
  },
  patterns: {
    'midiOutputMappings[].inputs[]': MIDI_OUTPUT_INPUT_ID,
    'midiOutputMappings[].passthroughInputs[]': MIDI_OUTPUT_INPUT_ID,
  },
  ranges: {
    'midiOutputMappings[].wpm': [MIDI_OUTPUT_MIN_WPM, MIDI_OUTPUT_MAX_WPM],
    'midiOutputMappings[].wordGap': [MIDI_OUTPUT_MIN_WORD_GAP, MIDI_OUTPUT_MAX_WORD_GAP],
  },
  integers: [
    'midiOutputMappings[].channel',
    'midiOutputMappings[].value',
    'midiOutputMappings[].dahValue',
    'midiOutputMappings[].wpm',
    'midiOutputMappings[].wordGap',
  ],
};

const REVIEW_LABELS = {
  midiOutputEnabled: 'MIDI output',
  midiOutputOverrideWpm: 'Straight Key MIDI outputs use local encoder speed',
};

/** What the MIDI Output item (master switch and WPM option) edits and says in a review. The mappings have their own descriptor. */
export const MIDI_OUTPUT_DESCRIPTOR: ItemDescriptor = {
  id: 'midi-output',
  keys: ['midiOutputEnabled', 'midiOutputOverrideWpm'],
  validate: () => [],
  review: labelledReview(REVIEW_LABELS),
};

/** The switch on its own wizard step. */
export const MIDI_OUTPUT_CONNECT_DESCRIPTOR = partDescriptor('midi-output-connect', ['midiOutputEnabled'], REVIEW_LABELS);

/** The local-speed option on its own wizard step. */
export const MIDI_OUTPUT_SPEED_DESCRIPTOR = partDescriptor('midi-output-speed', ['midiOutputOverrideWpm'], REVIEW_LABELS);
