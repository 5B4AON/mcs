/**
 * Morse Code Studio
 */

import { Type } from '@angular/core';
import { ItemDescriptor } from './item-descriptor';
import { AudioFeedbackGuardItemComponent } from './audio-feedback-guard/audio-feedback-guard-item.component';
import { AUDIO_FEEDBACK_GUARD_DESCRIPTOR } from './audio-feedback-guard/audio-feedback-guard-item.model';
import { SidetoneItemComponent } from './sidetone/sidetone-item.component';
import { SIDETONE_DESCRIPTOR } from './sidetone/sidetone-item.model';
import { FarnsworthItemComponent } from './farnsworth/farnsworth-item.component';
import { FARNSWORTH_DESCRIPTOR } from './farnsworth/farnsworth-item.model';
import { SpeedItemComponent } from './speed/speed-item.component';
import { ENCODER_SPEED_DESCRIPTOR, KEYER_SPEED_DESCRIPTOR, RX_SPEED_DESCRIPTOR, TX_SPEED_DESCRIPTOR, SPEEDS_DESCRIPTOR } from './speed/speed-item.model';
import { FlashlightItemComponent } from './flashlight/flashlight-item.component';
import { FLASHLIGHT_DESCRIPTOR } from './flashlight/flashlight-item.model';
import { VibrationItemComponent } from './vibration/vibration-item.component';
import { VIBRATION_DESCRIPTOR } from './vibration/vibration-item.model';
import { EncoderItemComponent } from './encoder/encoder-item.component';
import { ENCODER_DESCRIPTOR, ENCODER_IDENTITY_DESCRIPTOR, ENCODER_MODE_DESCRIPTOR, ENCODER_SOURCE_DESCRIPTOR } from './encoder/encoder-item.model';
import { PracticeItemComponent } from './practice/practice-item.component';
import {
  PRACTICE_BOOK_DESCRIPTOR, PRACTICE_CONTENT_DESCRIPTOR, PRACTICE_DESCRIPTOR, PRACTICE_FEEDBACK_DESCRIPTOR, PRACTICE_IDENTITY_DESCRIPTOR, PRACTICE_PIPELINE_DESCRIPTOR,
} from './practice/practice-item.model';
import { SendPracticeItemComponent } from './send-practice/send-practice-item.component';
import {
  SEND_PRACTICE_BOOK_DESCRIPTOR, SEND_PRACTICE_CHECKING_DESCRIPTOR, SEND_PRACTICE_CONTENT_DESCRIPTOR, SEND_PRACTICE_DESCRIPTOR, SEND_PRACTICE_HINT_DESCRIPTOR,
  SEND_PRACTICE_KEYS_DESCRIPTOR, SEND_PRACTICE_PIPELINE_DESCRIPTOR,
} from './send-practice/send-practice-item.model';
import { TextBlurItemComponent } from './text-blur/text-blur-item.component';
import { TEXT_BLUR_DESCRIPTOR } from './text-blur/text-blur-item.model';
import { StartCountdownItemComponent } from './start-countdown/start-countdown-item.component';
import { START_COUNTDOWN_DESCRIPTOR } from './start-countdown/start-countdown-item.model';
import { ShowProsignsItemComponent } from './show-prosigns/show-prosigns-item.component';
import { SHOW_PROSIGNS_DESCRIPTOR } from './show-prosigns/show-prosigns-item.model';
import { ProsignActionsItemComponent } from './prosign-actions/prosign-actions-item.component';
import { PROSIGN_ACTIONS_DESCRIPTOR } from './prosign-actions/prosign-actions-item.model';
import { EmojisItemComponent } from './emojis/emojis-item.component';
import { EMOJIS_DESCRIPTOR } from './emojis/emojis-item.model';
import { MicBiasInputItemComponent } from './mic-bias-input/mic-bias-input-item.component';
import { MIC_BIAS_INPUT_DESCRIPTOR, MIC_BIAS_INPUT_IDENTITY_DESCRIPTOR, MIC_BIAS_INPUT_SOURCE_DESCRIPTOR } from './mic-bias-input/mic-bias-input-item.model';
import { MouseKeyerItemComponent } from './mouse-keyer/mouse-keyer-item.component';
import { MOUSE_KEYER_BUTTONS_DESCRIPTOR, MOUSE_KEYER_DESCRIPTOR, MOUSE_KEYER_IDENTITY_DESCRIPTOR, MOUSE_KEYER_PADDLE_DESCRIPTOR } from './mouse-keyer/mouse-keyer-item.model';
import { TouchKeyerItemComponent } from './touch-keyer/touch-keyer-item.component';
import { TOUCH_KEYER_DESCRIPTOR, TOUCH_KEYER_IDENTITY_DESCRIPTOR, TOUCH_KEYER_MODE_DESCRIPTOR, TOUCH_KEYER_PADDLE_DESCRIPTOR } from './touch-keyer/touch-keyer-item.model';
import { SpriteKeyItemComponent } from './sprite-key/sprite-key-item.component';
import { SPRITE_KEY_ANIMATE_DESCRIPTOR, SPRITE_KEY_DESCRIPTOR, SPRITE_KEY_IDENTITY_DESCRIPTOR, SPRITE_KEY_MODE_DESCRIPTOR, SPRITE_KEY_PADDLE_DESCRIPTOR } from './sprite-key/sprite-key-item.model';
import { SerialInputItemComponent } from './serial-input/serial-input-item.component';
import { SERIAL_INPUT_DESCRIPTOR } from './serial-input/serial-input-item.model';
import { SerialOutputItemComponent } from './serial-output/serial-output-item.component';
import { SERIAL_OUTPUT_DESCRIPTOR } from './serial-output/serial-output-item.model';
import { WinkeyerItemComponent } from './winkeyer/winkeyer-item.component';
import { WINKEYER_CONNECT_DESCRIPTOR, WINKEYER_DESCRIPTOR, WINKEYER_PORT_DESCRIPTOR, WINKEYER_SEND_DESCRIPTOR, WINKEYER_SPEED_DESCRIPTOR } from './winkeyer/winkeyer-item.model';
import { RtdbInputItemComponent } from './rtdb-input/rtdb-input-item.component';
import { RTDB_INPUT_CONNECT_DESCRIPTOR, RTDB_INPUT_DESCRIPTOR, RTDB_INPUT_NAMES_DESCRIPTOR, RTDB_INPUT_PLAY_DESCRIPTOR } from './rtdb-input/rtdb-input-item.model';
import { RtdbOutputItemComponent } from './rtdb-output/rtdb-output-item.component';
import {
  RTDB_OUTPUT_CONNECT_DESCRIPTOR, RTDB_OUTPUT_DESCRIPTOR, RTDB_OUTPUT_IDENTITY_DESCRIPTOR, RTDB_OUTPUT_RELAY_DESCRIPTOR, RTDB_OUTPUT_SEND_DESCRIPTOR,
} from './rtdb-output/rtdb-output-item.model';
import { CameraInputItemComponent } from './camera-input/camera-input-item.component';
import { CAMERA_INPUT_DESCRIPTOR } from './camera-input/camera-input-item.model';
import { CwDetectorItemComponent } from './cw-detector/cw-detector-item.component';
import { CW_DETECTOR_DESCRIPTOR } from './cw-detector/cw-detector-item.model';
import { MidiOutputItemComponent } from './midi-output/midi-output-item.component';
import { MIDI_OUTPUT_CONNECT_DESCRIPTOR, MIDI_OUTPUT_DESCRIPTOR, MIDI_OUTPUT_SPEED_DESCRIPTOR } from './midi-output/midi-output-item.model';
import { MidiInputItemComponent } from './midi-input/midi-input-item.component';
import { MIDI_INPUT_DESCRIPTOR } from './midi-input/midi-input-item.model';
import { KeyboardKeyerItemComponent } from './keyboard-keyer/keyboard-keyer-item.component';
import { KEYBOARD_KEYER_DESCRIPTOR } from './keyboard-keyer/keyboard-keyer-item.model';

/** One registered item: how to draw it and what it edits. */
export interface RegisteredItem {
  component: Type<unknown>;
  descriptor: ItemDescriptor;
  /** Fixed inputs for this id, e.g. which speed a shared component shows */
  inputs?: Record<string, unknown>;
  /** The component has an `audioRunning` input for its test buttons */
  needsAudio?: boolean;
}

/** All settings items by id. Wizard flows refer to items by these ids. */
export const ITEM_REGISTRY: Record<string, RegisteredItem> = {
  sidetone: { component: SidetoneItemComponent, descriptor: SIDETONE_DESCRIPTOR, needsAudio: true },
  vibration: { component: VibrationItemComponent, descriptor: VIBRATION_DESCRIPTOR },
  flashlight: { component: FlashlightItemComponent, descriptor: FLASHLIGHT_DESCRIPTOR },
  encoder: { component: EncoderItemComponent, descriptor: ENCODER_DESCRIPTOR },
  'encoder-source': { component: EncoderItemComponent, descriptor: ENCODER_SOURCE_DESCRIPTOR, inputs: { part: 'source' } },
  'encoder-identity': { component: EncoderItemComponent, descriptor: ENCODER_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'encoder-mode': { component: EncoderItemComponent, descriptor: ENCODER_MODE_DESCRIPTOR, inputs: { part: 'mode' } },
  'practice': { component: PracticeItemComponent, descriptor: PRACTICE_DESCRIPTOR },
  'practice-content': { component: PracticeItemComponent, descriptor: PRACTICE_CONTENT_DESCRIPTOR, inputs: { part: 'content' } },
  'practice-book': { component: PracticeItemComponent, descriptor: PRACTICE_BOOK_DESCRIPTOR, inputs: { part: 'book' } },
  'practice-feedback': { component: PracticeItemComponent, descriptor: PRACTICE_FEEDBACK_DESCRIPTOR, inputs: { part: 'feedback' } },
  'practice-pipeline': { component: PracticeItemComponent, descriptor: PRACTICE_PIPELINE_DESCRIPTOR, inputs: { part: 'pipeline' } },
  'practice-identity': { component: PracticeItemComponent, descriptor: PRACTICE_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'send-practice': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_DESCRIPTOR },
  'send-practice-keys': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_KEYS_DESCRIPTOR, inputs: { part: 'keys' } },
  'send-practice-content': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_CONTENT_DESCRIPTOR, inputs: { part: 'content' } },
  'send-practice-book': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_BOOK_DESCRIPTOR, inputs: { part: 'book' } },
  'send-practice-checking': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_CHECKING_DESCRIPTOR, inputs: { part: 'checking' } },
  'send-practice-pipeline': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_PIPELINE_DESCRIPTOR, inputs: { part: 'pipeline' } },
  'send-practice-hint': { component: SendPracticeItemComponent, descriptor: SEND_PRACTICE_HINT_DESCRIPTOR, inputs: { part: 'hint' } },
  'text-blur': { component: TextBlurItemComponent, descriptor: TEXT_BLUR_DESCRIPTOR },
  'show-prosigns': { component: ShowProsignsItemComponent, descriptor: SHOW_PROSIGNS_DESCRIPTOR },
  'prosign-actions': { component: ProsignActionsItemComponent, descriptor: PROSIGN_ACTIONS_DESCRIPTOR },
  'emojis': { component: EmojisItemComponent, descriptor: EMOJIS_DESCRIPTOR },
  'mic-bias-input': { component: MicBiasInputItemComponent, descriptor: MIC_BIAS_INPUT_DESCRIPTOR },
  'mic-bias-input-source': { component: MicBiasInputItemComponent, descriptor: MIC_BIAS_INPUT_SOURCE_DESCRIPTOR, inputs: { part: 'source' } },
  'mic-bias-input-identity': { component: MicBiasInputItemComponent, descriptor: MIC_BIAS_INPUT_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'mouse-keyer': { component: MouseKeyerItemComponent, descriptor: MOUSE_KEYER_DESCRIPTOR },
  'mouse-keyer-buttons': { component: MouseKeyerItemComponent, descriptor: MOUSE_KEYER_BUTTONS_DESCRIPTOR, inputs: { part: 'buttons' } },
  'mouse-keyer-paddle': { component: MouseKeyerItemComponent, descriptor: MOUSE_KEYER_PADDLE_DESCRIPTOR, inputs: { part: 'paddle' } },
  'mouse-keyer-identity': { component: MouseKeyerItemComponent, descriptor: MOUSE_KEYER_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'touch-keyer': { component: TouchKeyerItemComponent, descriptor: TOUCH_KEYER_DESCRIPTOR },
  'touch-keyer-mode': { component: TouchKeyerItemComponent, descriptor: TOUCH_KEYER_MODE_DESCRIPTOR, inputs: { part: 'mode' } },
  'touch-keyer-paddle': { component: TouchKeyerItemComponent, descriptor: TOUCH_KEYER_PADDLE_DESCRIPTOR, inputs: { part: 'paddle' } },
  'touch-keyer-identity': { component: TouchKeyerItemComponent, descriptor: TOUCH_KEYER_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'sprite-key': { component: SpriteKeyItemComponent, descriptor: SPRITE_KEY_DESCRIPTOR },
  'sprite-key-mode': { component: SpriteKeyItemComponent, descriptor: SPRITE_KEY_MODE_DESCRIPTOR, inputs: { part: 'mode' } },
  'sprite-key-paddle': { component: SpriteKeyItemComponent, descriptor: SPRITE_KEY_PADDLE_DESCRIPTOR, inputs: { part: 'paddle' } },
  'sprite-key-identity': { component: SpriteKeyItemComponent, descriptor: SPRITE_KEY_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'sprite-key-animate': { component: SpriteKeyItemComponent, descriptor: SPRITE_KEY_ANIMATE_DESCRIPTOR, inputs: { part: 'animate' } },
  'midi-output': { component: MidiOutputItemComponent, descriptor: MIDI_OUTPUT_DESCRIPTOR },
  'midi-output-connect': { component: MidiOutputItemComponent, descriptor: MIDI_OUTPUT_CONNECT_DESCRIPTOR, inputs: { part: 'connect' } },
  'midi-output-speed': { component: MidiOutputItemComponent, descriptor: MIDI_OUTPUT_SPEED_DESCRIPTOR, inputs: { part: 'speed' } },
  'serial-input': { component: SerialInputItemComponent, descriptor: SERIAL_INPUT_DESCRIPTOR },
  'serial-output': { component: SerialOutputItemComponent, descriptor: SERIAL_OUTPUT_DESCRIPTOR },
  'winkeyer': { component: WinkeyerItemComponent, descriptor: WINKEYER_DESCRIPTOR },
  'winkeyer-connect': { component: WinkeyerItemComponent, descriptor: WINKEYER_CONNECT_DESCRIPTOR, inputs: { part: 'connect' } },
  'winkeyer-port': { component: WinkeyerItemComponent, descriptor: WINKEYER_PORT_DESCRIPTOR, inputs: { part: 'port' } },
  'winkeyer-send': { component: WinkeyerItemComponent, descriptor: WINKEYER_SEND_DESCRIPTOR, inputs: { part: 'send' } },
  'winkeyer-speed': { component: WinkeyerItemComponent, descriptor: WINKEYER_SPEED_DESCRIPTOR, inputs: { part: 'speed' } },
  'camera-input': { component: CameraInputItemComponent, descriptor: CAMERA_INPUT_DESCRIPTOR },
  'cw-detector': { component: CwDetectorItemComponent, descriptor: CW_DETECTOR_DESCRIPTOR, needsAudio: true },
  'cw-detector-tune': { component: CwDetectorItemComponent, descriptor: CW_DETECTOR_DESCRIPTOR, inputs: { tuneOnly: true }, needsAudio: true },
  'audio-feedback-guard': { component: AudioFeedbackGuardItemComponent, descriptor: AUDIO_FEEDBACK_GUARD_DESCRIPTOR },
  'rtdb-input': { component: RtdbInputItemComponent, descriptor: RTDB_INPUT_DESCRIPTOR },
  'rtdb-input-connect': { component: RtdbInputItemComponent, descriptor: RTDB_INPUT_CONNECT_DESCRIPTOR, inputs: { part: 'connect' } },
  'rtdb-input-play': { component: RtdbInputItemComponent, descriptor: RTDB_INPUT_PLAY_DESCRIPTOR, inputs: { part: 'play' } },
  'rtdb-input-names': { component: RtdbInputItemComponent, descriptor: RTDB_INPUT_NAMES_DESCRIPTOR, inputs: { part: 'names' } },
  'rtdb-output': { component: RtdbOutputItemComponent, descriptor: RTDB_OUTPUT_DESCRIPTOR },
  'rtdb-output-connect': { component: RtdbOutputItemComponent, descriptor: RTDB_OUTPUT_CONNECT_DESCRIPTOR, inputs: { part: 'connect' } },
  'rtdb-output-send': { component: RtdbOutputItemComponent, descriptor: RTDB_OUTPUT_SEND_DESCRIPTOR, inputs: { part: 'send' } },
  'rtdb-output-identity': { component: RtdbOutputItemComponent, descriptor: RTDB_OUTPUT_IDENTITY_DESCRIPTOR, inputs: { part: 'identity' } },
  'rtdb-output-relay': { component: RtdbOutputItemComponent, descriptor: RTDB_OUTPUT_RELAY_DESCRIPTOR, inputs: { part: 'relay' } },
  'midi-input': { component: MidiInputItemComponent, descriptor: MIDI_INPUT_DESCRIPTOR },
  'keyboard-keyer': { component: KeyboardKeyerItemComponent, descriptor: KEYBOARD_KEYER_DESCRIPTOR },
  farnsworth: { component: FarnsworthItemComponent, descriptor: FARNSWORTH_DESCRIPTOR },
  'start-countdown': { component: StartCountdownItemComponent, descriptor: START_COUNTDOWN_DESCRIPTOR },
  'encoder-speed': { component: SpeedItemComponent, descriptor: ENCODER_SPEED_DESCRIPTOR, inputs: { show: ['encoder'] } },
  'keyer-speed': { component: SpeedItemComponent, descriptor: KEYER_SPEED_DESCRIPTOR, inputs: { show: ['keyer'] } },
  'rx-speed': { component: SpeedItemComponent, descriptor: RX_SPEED_DESCRIPTOR, inputs: { show: ['rx'] } },
  'tx-speed': { component: SpeedItemComponent, descriptor: TX_SPEED_DESCRIPTOR, inputs: { show: ['tx'] } },
  speeds: { component: SpeedItemComponent, descriptor: SPEEDS_DESCRIPTOR },
};
