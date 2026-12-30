/**
 * Morse Code Studio
 */

import type { AppSettings } from '../../../services/settings.service';
import type { DecoderSource } from '../../../services/settings-common';
import { inputKeying, inputSources } from '../../../services/midi-output-inputs';
import { sendPracticeInputRows } from '../send-practice/send-practice-inputs';

/** One line of a MIDI output mapping's "Relay from other Inputs" list. */
export interface MidiOutputInputRow {
  id: string;
  label: string;
  sources: DecoderSource[];
  /** The input keys as a paddle now, so a Paddle output can pass its contacts through */
  paddle: boolean;
  /** False when the input's own Settings switch or mapping is off */
  available: boolean;
}

/** Every input that can be sent to a MIDI output: typed text, each key that is set up, the relay and the decoders. */
export function midiOutputInputRows(s: AppSettings): MidiOutputInputRow[] {
  const rows = [
    { id: 'encoder', label: 'Keyboard Encoder (typed text)', available: true },
    ...sendPracticeInputRows(s).filter(row => row.id !== 'keyboard-straight' || s.keyboardInputMappings.some(m => m.mode === 'straightKey')),
    { id: 'rtdb', label: 'Firebase RTDB', available: s.rtdbInputEnabled },
    { id: 'cw', label: 'Audio Decoder', available: s.cwInputEnabled },
    { id: 'camera', label: 'Video Decoder', available: s.cameraInputEnabled },
  ];
  return rows.map(({ id, label, available }) => ({
    id, label, available, sources: inputSources(s, id), paddle: inputKeying(s, id).paddle,
  }));
}
