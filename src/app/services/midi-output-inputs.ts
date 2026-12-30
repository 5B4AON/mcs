/**
 * Morse Code Studio
 */

import type { AppSettings } from './settings.service';
import type { DecoderSource } from './settings-common';
import type { MidiOutputMapping } from '../components/settings-items/midi-output/midi-output-item.model';
import { keyInputId } from './key-input-id';

/*
 * Which inputs a MIDI output mapping sends. A mapping lists the ids of its ticked inputs: the key ids of
 * `keyInputId()` plus `encoder` (typed text and practice), `rtdb`, `cw` (Audio Decoder) and `camera` (Video Decoder).
 * Nothing else reaches the output. Pure helpers shared by the output service, Settings and the review screens.
 */

/** Shape of a stored input id (it may still point at a mapping that no longer exists) */
export const MIDI_OUTPUT_INPUT_ID = /^(?:encoder|rtdb|cw|camera|keyboard-straight|mouse|touch|micbias|(?:keyboard|midi|serial):\d+)$/;

/** Id of the input a decoded character came from, or null when it is not one that can be sent */
export function midiOutputInputId(entry: { inputPath?: string; fromRtdb?: boolean }): string | null {
  if (entry.fromRtdb) return 'rtdb';
  if (entry.inputPath === 'cwAudio') return 'cw';
  if (entry.inputPath === 'camera') return 'camera';
  return keyInputId(entry.inputPath);
}

/** Whether a mapping is on, has the input ticked and forwards this direction */
export function takesInput(m: MidiOutputMapping, id: string, source: DecoderSource): boolean {
  return m.enabled && (m.forward === 'both' || m.forward === source) && m.inputs.includes(id);
}

/** Whether the contacts of this input path go straight to the output instead of being decoded and sent again */
export function passesThrough(m: MidiOutputMapping, inputPath: string | undefined): boolean {
  const id = keyInputId(inputPath);
  return m.mode === 'paddle' && id !== null && /Paddle(?::\d+)?$/.test(inputPath ?? '') && m.passthroughInputs.includes(id);
}

/** How an input can key at the moment: as a paddle, as a straight key, or both (mouse buttons, two touch keyers); neither for text. */
export function inputKeying(s: AppSettings, id: string): { paddle: boolean; straight: boolean } {
  const of = (modes: string[]) => ({
    paddle: modes.some(m => m === 'paddle' || m === 'dit' || m === 'dah'),
    straight: modes.some(m => m === 'straight' || m === 'straightKey'),
  });
  if (id === 'keyboard-straight' || id === 'micbias') return of(['straight']);
  if (id === 'mouse') return of([s.mouseLeftAction, s.mouseMiddleAction, s.mouseRightAction]);
  if (id === 'touch') {
    // Only the keyers that are switched on count; with both off, how each is set up
    const none = !s.touchKeyerEnabled && !s.spriteButtonEnabled;
    return of([
      ...(s.touchKeyerEnabled || none ? [s.touchKeyerMode] : []),
      ...(s.spriteButtonEnabled || none ? [s.spriteKeyerMode] : []),
    ]);
  }
  const mapping = mappedInput(s, id);
  return of(mapping ? [mapping.mode] : []);
}

/** The directions (RX, TX) an input is set to; empty when it does not exist any more */
export function inputSources(s: AppSettings, id: string): DecoderSource[] {
  switch (id) {
    case 'encoder': return [s.encoderSource];
    case 'rtdb': return [s.rtdbInputSource];
    case 'cw': return [s.cwInputSource];
    case 'camera': return [s.cameraInputSource];
    case 'mouse': return [s.mouseKeyerSource];
    case 'micbias': return [s.micBiasInputSource];
    case 'touch': return [...new Set([s.touchKeyerSource, s.spriteSource])];
    case 'keyboard-straight':
      return [...new Set(s.keyboardInputMappings.filter(m => m.mode === 'straightKey').map(m => m.source))];
  }
  const mapping = mappedInput(s, id);
  return mapping ? [mapping.source] : [];
}

/** Whether an input exists and its direction is one the output forwards */
export function inputMatches(s: AppSettings, id: string, forward: MidiOutputMapping['forward']): boolean {
  return inputSources(s, id).some(source => forward === 'both' || forward === source);
}

/** The ticked inputs of a mapping that can really send something through it */
export function effectiveInputs(s: AppSettings, m: Pick<MidiOutputMapping, 'inputs' | 'forward'>): string[] {
  return m.inputs.filter(id => inputMatches(s, id, m.forward));
}

/**
 * Whether a Paddle mapping sends anything by decoding it first, so its paddle mode and speed are used. Not when
 * every ticked input is a paddle that is passed through. With nothing ticked the settings still apply.
 */
export function usesOwnKeyerSettings(s: AppSettings, m: Pick<MidiOutputMapping, 'mode' | 'inputs' | 'passthroughInputs' | 'forward'>): boolean {
  if (m.mode !== 'paddle') return false;
  const inputs = effectiveInputs(s, m);
  return !inputs.length || inputs.some(id => {
    const keying = inputKeying(s, id);
    return !m.passthroughInputs.includes(id) || !keying.paddle || keying.straight;
  });
}

/** Whether a switched-on MIDI output sends what comes from any of these inputs */
export function midiOutputSends(s: AppSettings, ids: readonly string[]): boolean {
  return s.midiOutputEnabled && s.midiOutputMappings.some(m => m.enabled && effectiveInputs(s, m).some(id => ids.includes(id)));
}

/** Input mappings are referred to by position: forget a deleted one and shift those after it */
export function withoutInputMapping(
  mappings: readonly MidiOutputMapping[], kind: 'keyboard' | 'midi' | 'serial', index: number,
): MidiOutputMapping[] {
  const adjust = (ids: readonly string[]): string[] => ids.flatMap(id => {
    const [prefix, n] = id.split(':');
    if (prefix !== kind || n === undefined) return [id];
    if (+n === index) return [];
    return [+n > index ? `${kind}:${+n - 1}` : id];
  });
  return mappings.map(m => ({ ...m, inputs: adjust(m.inputs), passthroughInputs: adjust(m.passthroughInputs) }));
}

function mappedInput(s: AppSettings, id: string): { mode: string; source: DecoderSource } | undefined {
  const mapped = /^(keyboard|midi|serial):(\d+)$/.exec(id);
  if (!mapped) return undefined;
  const lists = { keyboard: s.keyboardInputMappings, midi: s.midiInputMappings, serial: s.serialInputMappings };
  return lists[mapped[1] as keyof typeof lists][+mapped[2]];
}
