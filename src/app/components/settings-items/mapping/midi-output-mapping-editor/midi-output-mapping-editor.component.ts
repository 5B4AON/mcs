/**
 * Morse Code Studio
 */

import { Component, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  MIDI_OUTPUT_MAX_WORD_GAP, MIDI_OUTPUT_MAX_WPM, MIDI_OUTPUT_MIN_WORD_GAP, MIDI_OUTPUT_MIN_WPM, MidiOutputMapping, MidiOutputMode, newMidiOutputMapping, PADDLE_MODE_LABELS,
} from '../../midi-output/midi-output-item.model';
import { MidiOutputInputRow, midiOutputInputRows } from '../../midi-output/midi-output-input-rows';
import { OutputForward, PADDLE_MODES, PaddleMode } from '../../../../services/settings-common';
import { effectiveInputs, usesOwnKeyerSettings } from '../../../../services/midi-output-inputs';
import { SETTINGS_SCOPE } from '../../settings-scope';
import { StepperComponent } from '../../stepper/stepper.component';
import { HelpLinkButtonComponent } from '../../help-link-button/help-link-button.component';
import { MidiOutputService, midiOutputNoteName } from '../../../../services/midi-output.service';
import { NoteField } from '../midi-input-mapping-editor/midi-input-mapping-editor.component';

/** Result of a validated MIDI output mapping edit (one mapping, ready to store). */
export interface MidiOutputEditSaveEvent {
  deviceId: string;
  channel: number;
  forward: OutputForward;
  mode: MidiOutputMode;
  value: number;
  dahValue: number;
  inputs: string[];
  passthroughInputs: string[];
  paddleMode: PaddleMode;
  wpm: number;
  wordGap: number;
}

/**
 * The fields of one MIDI output mapping: device, channel, RX/TX forwarding,
 * mode, note pickers, the inputs it sends (with passthrough for paddles), the
 * external keyer's mode and speed, and a test button. Frameless, so
 * Settings shows it in a popup and the wizard flat on a step. The host calls
 * `build()` to validate and get the mapping values (null if invalid).
 * Overlapping notes are only a warning, as before.
 */
@Component({
  selector: 'app-midi-output-mapping-editor',
  standalone: true,
  imports: [FormsModule, NgTemplateOutlet, HelpLinkButtonComponent, StepperComponent],
  templateUrl: './midi-output-mapping-editor.component.html',
  styles: [':host { display: block; }'],
})
export class MidiOutputMappingEditorComponent implements OnChanges {
  /** The mapping to start from */
  @Input() mapping: MidiOutputMapping = newMidiOutputMapping();

  /** Index of the mapping being edited (-1 for a new one) */
  @Input() editIndex = -1;

  /** Available MIDI output devices */
  @Input() midiDevices: { id: string; name: string }[] = [];

  /** All output mappings, for the overlap warning */
  @Input() allMappings: MidiOutputMapping[] = [];

  /** Prefix that keeps element ids unique when two editors exist at once */
  @Input() idPrefix = 'midiOut';

  /** Settings can test a live output; the wizard edits a draft that is not active yet. */
  @Input() showTestButton = true;

  editDeviceId = '';
  editChannel = 1;
  editForward: OutputForward = 'tx';
  editMode: MidiOutputMode = 'straightKey';
  editInputs: string[] = [];
  editPassthrough: string[] = [];
  editPaddleMode: PaddleMode = 'iambic-b';
  editWpm = 12;
  editWordGap = 8;

  readonly dit = new NoteField(80);
  readonly dah = new NoteField(84);

  error = '';

  readonly noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  readonly octaves = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  readonly midiChannels = Array.from({ length: 16 }, (_, i) => i + 1);

  readonly paddleModes = PADDLE_MODES;
  readonly paddleModeLabels = PADDLE_MODE_LABELS;
  readonly minWpm = MIDI_OUTPUT_MIN_WPM;
  readonly maxWpm = MIDI_OUTPUT_MAX_WPM;
  readonly minWordGap = MIDI_OUTPUT_MIN_WORD_GAP;
  readonly maxWordGap = MIDI_OUTPUT_MAX_WORD_GAP;

  /** The settings being edited (live, or the wizard's draft): they say which inputs exist */
  private readonly s = inject(SETTINGS_SCOPE).value;

  constructor(public midiOutput: MidiOutputService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mapping']) this.load();
  }

  private load(): void {
    const m = this.mapping;
    this.editDeviceId = m.deviceId;
    this.editChannel = m.channel;
    this.editForward = m.forward;
    this.editMode = m.mode;
    this.editInputs = [...m.inputs];
    this.editPassthrough = [...m.passthroughInputs];
    this.editPaddleMode = m.paddleMode;
    this.editWpm = m.wpm;
    this.editWordGap = m.wordGap;
    this.dit.set(m.value >= 0 ? m.value : 80);
    this.dah.set(m.dahValue >= 0 ? m.dahValue : 84);
    this.error = '';
  }

  /** The fields as they stand now (no validation), to tell whether anything was changed. */
  fields(): MidiOutputEditSaveEvent {
    const paddle = this.editMode === 'paddle';
    return {
      deviceId: this.editDeviceId, channel: this.editChannel, forward: this.editForward,
      mode: this.editMode, value: this.dit.value, dahValue: paddle ? this.dah.value : -1,
      inputs: [...this.editInputs], passthroughInputs: [...this.editPassthrough],
      paddleMode: this.editPaddleMode, wpm: this.editWpm, wordGap: this.editWordGap,
    };
  }

  /** Put the fields back to the `mapping` input. */
  reset(): void {
    this.load();
  }

  /** Human-readable note */
  noteDisplay(note: number): string {
    if (note < 0) return '(none)';
    return `${midiOutputNoteName(note)} (${note})`;
  }

  /** Send a 1-second pulse on the dit/straight-key note (needs a connected device). */
  async testMapping(): Promise<void> {
    await this.midiOutput.testMapping(this.dit.value, this.editChannel, this.editDeviceId);
  }

  /** Validate the fields; returns the mapping values, or null with `error` set. */
  build(): MidiOutputEditSaveEvent | null {
    const paddle = this.editMode === 'paddle';
    const value = this.dit.value;
    const dahValue = paddle ? this.dah.value : -1;
    if (value < 0 || value > 127) {
      this.error = 'MIDI note value must be 0–127.';
      return null;
    }
    if (paddle && (dahValue < 0 || dahValue > 127)) {
      this.error = 'Dah paddle MIDI note value must be 0–127.';
      return null;
    }
    this.error = '';
    // A tick that is not on screen (another direction, a deleted input) must not send anything later on
    const fields = this.fields();
    const shown = new Set(this.rows.map(row => row.id));
    const paddles = new Set(paddle ? this.rows.filter(row => row.paddle).map(row => row.id) : []);
    return {
      ...fields,
      inputs: fields.inputs.filter(id => shown.has(id)),
      passthroughInputs: fields.passthroughInputs.filter(id => paddles.has(id)),
    };
  }

  /** Non-blocking warning for equal paddle notes or notes shared with another mapping. */
  get warning(): string {
    const paddle = this.editMode === 'paddle';
    const value = this.dit.value;
    const dahValue = paddle ? this.dah.value : -1;
    if (paddle && value === dahValue) {
      return 'Dit and dah paddle notes are the same, so the external keyer cannot tell the two paddles apart.';
    }
    const myNotes = dahValue >= 0 ? [value, dahValue] : [value];
    for (let i = 0; i < this.allMappings.length; i++) {
      if (i === this.editIndex) continue;
      const other = this.allMappings[i];
      const deviceOverlap = !this.editDeviceId || !other.deviceId || this.editDeviceId === other.deviceId;
      if (!deviceOverlap || this.editChannel !== other.channel) continue;
      const otherNotes = [other.value];
      if (other.mode === 'paddle' && other.dahValue >= 0) otherNotes.push(other.dahValue);
      for (const n of myNotes) {
        if (otherNotes.includes(n)) {
          return `Note ${midiOutputNoteName(n)} (${n}) overlaps with mapping #${i + 1} on the same device and channel. This is allowed but may cause unexpected behaviour if both mappings fire simultaneously.`;
        }
      }
    }
    return '';
  }

  /** The inputs that can be sent with the chosen Forward setting */
  get rows(): MidiOutputInputRow[] {
    return midiOutputInputRows(this.s())
      .filter(row => row.sources.some(source => this.editForward === 'both' || source === this.editForward));
  }

  rowLabel(row: MidiOutputInputRow): string {
    return `${row.label} [${row.sources.map(source => source.toUpperCase()).join('/')}]${row.available ? '' : ' (off)'}`;
  }

  get sendsNothing(): boolean {
    return !effectiveInputs(this.s(), this.fields()).length;
  }

  /** A ticked paddle goes straight to the external keyer */
  get hasPassthrough(): boolean {
    return this.editMode === 'paddle' && this.rows.some(row => row.paddle && this.editPassthrough.includes(row.id));
  }

  /** Something is decoded and sent again, so the keyer mode and speed of this output are used */
  get ownKeyerSettings(): boolean {
    return usesOwnKeyerSettings(this.s(), this.fields());
  }

  toggleInput(id: string): void {
    this.editInputs = this.toggled(this.editInputs, id);
    if (!this.editInputs.includes(id)) this.editPassthrough = this.editPassthrough.filter(other => other !== id);
  }

  togglePassthrough(id: string): void {
    this.editPassthrough = this.toggled(this.editPassthrough, id);
  }

  /** The list with `id` added or removed, in screen order so ticking back and forth is not a change */
  private toggled(ids: string[], id: string): string[] {
    const next = new Set(ids);
    if (!next.delete(id)) next.add(id);
    const order = midiOutputInputRows(this.s()).map(row => row.id);
    return [...order.filter(other => next.has(other)), ...ids.filter(other => next.has(other) && !order.includes(other))];
  }
}
