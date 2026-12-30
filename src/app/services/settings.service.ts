/**
 * Morse Code Studio
 */

import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { timingsFromWpm, registerCustomProsigns } from '../morse-table';
import { AudioDeviceService } from './audio-device.service';
import { DEFAULT_FULLSCREEN_FONT, FULLSCREEN_FONTS, FullscreenFontId } from '../fullscreen-fonts';
import {
  MEDIA_ACTIONS, MediaAction, mergeFieldRules, PADDLE_MODES, PaddleMode, SettingsFieldRules,
} from './settings-common';
import { CAMERA_INPUT_DEFAULTS, CAMERA_INPUT_FIELD_RULES, CameraInputSettings } from '../components/settings-items/camera-input/camera-input-item.model';
import { CW_DETECTOR_DEFAULTS, CW_DETECTOR_FIELD_RULES, CwDetectorSettings } from '../components/settings-items/cw-detector/cw-detector-item.model';
import { EMOJIS_DEFAULTS, EMOJIS_FIELD_RULES, EmojisSettings } from '../components/settings-items/emojis/emojis-item.model';
import { ENCODER_DEFAULTS, ENCODER_FIELD_RULES, EncoderSettings } from '../components/settings-items/encoder/encoder-item.model';
import { FARNSWORTH_DEFAULTS, FARNSWORTH_FIELD_RULES, FarnsworthSettings } from '../components/settings-items/farnsworth/farnsworth-item.model';
import { KEYBOARD_KEYER_DEFAULTS, KEYBOARD_KEYER_FIELD_RULES, KeyboardKeyerSettings } from '../components/settings-items/keyboard-keyer/keyboard-keyer-item.model';
import { KEYBOARD_SHORTCUTS_DEFAULTS, KEYBOARD_SHORTCUTS_FIELD_RULES, KeyboardShortcutsSettings } from '../components/settings-items/keyboard-shortcuts/keyboard-shortcuts-item.model';
import { MIDI_INPUT_DEFAULTS, MIDI_INPUT_FIELD_RULES, MidiInputSettings } from '../components/settings-items/midi-input/midi-input-item.model';
import { MIDI_OUTPUT_DEFAULTS, MIDI_OUTPUT_FIELD_RULES, MidiOutputSettings, upgradeMidiOutputMapping } from '../components/settings-items/midi-output/midi-output-item.model';
import { MIC_BIAS_INPUT_DEFAULTS, MIC_BIAS_INPUT_FIELD_RULES, MicBiasInputSettings } from '../components/settings-items/mic-bias-input/mic-bias-input-item.model';
import { MOUSE_KEYER_DEFAULTS, MOUSE_KEYER_FIELD_RULES, MouseKeyerSettings } from '../components/settings-items/mouse-keyer/mouse-keyer-item.model';
import { PRACTICE_DEFAULTS, PRACTICE_FIELD_RULES, PracticeSettings } from '../components/settings-items/practice/practice-item.model';
import { SEND_PRACTICE_DEFAULTS, SEND_PRACTICE_FIELD_RULES, SendPracticeSettings } from '../components/settings-items/send-practice/send-practice-item.model';
import { PROSIGN_ACTIONS_DEFAULTS, PROSIGN_ACTIONS_FIELD_RULES, ProsignActionsSettings } from '../components/settings-items/prosign-actions/prosign-actions-item.model';
import { RTDB_INPUT_DEFAULTS, RTDB_INPUT_FIELD_RULES, RtdbInputSettings } from '../components/settings-items/rtdb-input/rtdb-input-item.model';
import { RTDB_OUTPUT_DEFAULTS, RTDB_OUTPUT_FIELD_RULES, RtdbOutputSettings } from '../components/settings-items/rtdb-output/rtdb-output-item.model';
import { SERIAL_INPUT_DEFAULTS, SERIAL_INPUT_FIELD_RULES, SerialInputSettings } from '../components/settings-items/serial-input/serial-input-item.model';
import { SERIAL_OUTPUT_DEFAULTS, SERIAL_OUTPUT_FIELD_RULES, SerialOutputSettings } from '../components/settings-items/serial-output/serial-output-item.model';
import { SHOW_PROSIGNS_DEFAULTS, ShowProsignsSettings } from '../components/settings-items/show-prosigns/show-prosigns-item.model';
import { SIDETONE_DEFAULTS, SIDETONE_FIELD_RULES, SidetoneSettings } from '../components/settings-items/sidetone/sidetone-item.model';
import { SPRITE_KEY_DEFAULTS, SPRITE_KEY_FIELD_RULES, SpriteKeySettings } from '../components/settings-items/sprite-key/sprite-key-item.model';
import { TEXT_BLUR_DEFAULTS, TEXT_BLUR_FIELD_RULES, TextBlurSettings } from '../components/settings-items/text-blur/text-blur-item.model';
import { START_COUNTDOWN_DEFAULTS, START_COUNTDOWN_FIELD_RULES, StartCountdownSettings } from '../components/settings-items/start-countdown/start-countdown-item.model';
import { TOUCH_KEYER_DEFAULTS, TOUCH_KEYER_FIELD_RULES, TouchKeyerSettings } from '../components/settings-items/touch-keyer/touch-keyer-item.model';
import { FLASHLIGHT_DEFAULTS, FLASHLIGHT_FIELD_RULES, FlashlightSettings } from '../components/settings-items/flashlight/flashlight-item.model';
import { VIBRATION_DEFAULTS, VIBRATION_FIELD_RULES, VibrationSettings } from '../components/settings-items/vibration/vibration-item.model';
import { WINKEYER_DEFAULTS, WINKEYER_FIELD_RULES, WinkeyerSettings } from '../components/settings-items/winkeyer/winkeyer-item.model';

export type SettingsSaveResult = 'saved' | 'no-profile' | 'storage-error';

/**
 * Unique identifier for each decoder input pipeline.
 *
 * Every input source that engages a decoder gets its own pipeline with
 * independent timing state and pattern buffer. Inputs that support both
 * straight-key and paddle modes are treated as two separate pipelines so
 * they can run autonomously without corrupting each other's decode state.
 */
export type InputPath =
  | 'cwAudio'               // CW tone detection (straight key via audio channel)
  | 'camera'                // Video Decoder (a blinking light seen by the camera)
  | 'keyboardStraightKey'   // Keyboard straight key
  | 'keyboardPaddle'        // Keyboard iambic/ultimatic paddle (external callers)
  | `keyboardPaddle:${number}` // Per-mapping keyboard paddle pipeline
  | 'mouseStraightKey'      // Mouse button as straight key
  | 'mousePaddle'           // Mouse button as paddle
  | 'touchStraightKey'      // Touch screen straight key
  | 'touchPaddle'           // Touch screen paddle
  | 'micBiasStraightKey'    // Headset / media Play/Pause button as straight key (Mic Bias Input)
  | 'midiStraightKey'       // MIDI note as straight key (external callers)
  | `midiStraightKey:${number}` // Per-mapping MIDI straight key pipeline
  | 'midiPaddle'            // MIDI note as paddle (external callers)
  | `midiPaddle:${number}`  // Per-mapping MIDI paddle pipeline
  | 'serialStraightKey'     // Serial port input signal as straight key (external callers)
  | `serialStraightKey:${number}` // Per-mapping serial straight key pipeline
  | 'serialPaddle'          // Serial port input signal as paddle (external callers)
  | `serialPaddle:${number}`; // Per-mapping serial paddle pipeline

/**
 * Settings that no single item owns: the speeds shared by the decoders,
 * encoder and keyers, the global paddle mode, the fullscreen display and the
 * screen settings (wake lock, auto full screen).
 */
export interface CommonSettings {
  // --- Speeds (decoders, encoder, keyers) ---
  rxDecoderWpm: number;
  txDecoderWpm: number;
  encoderWpm: number;
  /** Keyer WPM for all paddle inputs (keyboard + MIDI) */
  keyerWpm: number;
  /** Fallback paddle mode when a keyer call names none; every keyer and mapping now has its own paddle mode */
  paddleMode: PaddleMode;

  // --- Fullscreen view ---
  /** Last chosen fullscreen input: mapped keying or typing */
  fullscreenInputMode: 'key' | 'type';
  /** Lens mode: show only the latest character and its symbols in fullscreen */
  fullscreenLensEnabled: boolean;
  /** Vintage Look shows a paper picture behind the text (off: the plain cream colour) */
  vintagePaper: boolean;
  /** Font used in the fullscreen view */
  fullscreenFont: FullscreenFontId;
  /** Fullscreen text size in px */
  fullscreenFontSize: number;
  fullscreenFontBold: boolean;
  /** Row spacing in em (line-height plus margin between lines) */
  fullscreenLineSpacing: number;
  /** Fullscreen colours (hex) */
  fullscreenRxForeground: string;
  fullscreenRxBackground: string;
  fullscreenTxForeground: string;
  fullscreenTxBackground: string;
  /** Colour of unsent (buffered) text */
  fullscreenBufferForeground: string;
  /** Colour of the character being transmitted */
  fullscreenSendingForeground: string;

  // --- Screen settings ---
  /** Keep the screen active to prevent idle sleep (mobile devices) */
  wakeLockEnabled: boolean;
  /** Put the browser page into full screen (Fullscreen API), not the app's fullscreen view */
  autoFullscreen: boolean;

  // --- Media Controls ---
  /** A headset button, media key or lock-screen control can act (the other settings below say how); the stored key keeps its old name so saved profiles still apply */
  mediaPlayPauseEnabled: boolean;
  /** What the Play/Pause control (play, pause, the Play/Pause media key) does */
  mediaPlayPauseAction: MediaAction;
  /** What the Next control does */
  mediaNextAction: MediaAction;
  /** What the Previous control does */
  mediaPreviousAction: MediaAction;
  /** What the Stop control does */
  mediaStopAction: MediaAction;
}

const COMMON_DEFAULTS: CommonSettings = {
  rxDecoderWpm: 12,
  txDecoderWpm: 12,
  encoderWpm: 12,
  keyerWpm: 12,
  paddleMode: 'iambic-b',

  fullscreenInputMode: 'key',
  fullscreenLensEnabled: false,
  vintagePaper: true,
  fullscreenFont: DEFAULT_FULLSCREEN_FONT,
  fullscreenFontSize: 24,
  fullscreenFontBold: false,
  fullscreenLineSpacing: 0.1,
  fullscreenRxForeground: '#40e0d0',
  fullscreenRxBackground: '#0e1218',
  fullscreenTxForeground: '#ffd700',
  fullscreenTxBackground: '#0d0d18',
  fullscreenBufferForeground: '#666666',
  fullscreenSendingForeground: '#ffff00',

  wakeLockEnabled: false,
  autoFullscreen: false,
  mediaPlayPauseEnabled: false,
  mediaPlayPauseAction: 'play-pause',
  mediaNextAction: 'play-pause',
  mediaPreviousAction: 'replay-word',
  mediaStopAction: 'clear-session',
};

const COMMON_FIELD_RULES: SettingsFieldRules = {
  enums: {
    paddleMode: PADDLE_MODES,
    fullscreenInputMode: ['key', 'type'],
    fullscreenFont: FULLSCREEN_FONTS.map(f => f.id),
    mediaPlayPauseAction: MEDIA_ACTIONS,
    mediaNextAction: MEDIA_ACTIONS,
    mediaPreviousAction: MEDIA_ACTIONS,
    mediaStopAction: MEDIA_ACTIONS,
  },
  colors: [
    'fullscreenRxForeground',
    'fullscreenRxBackground',
    'fullscreenTxForeground',
    'fullscreenTxBackground',
    'fullscreenBufferForeground',
    'fullscreenSendingForeground',
  ],
  // Matching the fullscreen menu sliders
  ranges: {
    fullscreenFontSize: [12, 1200],
    fullscreenLineSpacing: [-0.3, 0.5],
  },
  integers: ['rxDecoderWpm', 'txDecoderWpm', 'encoderWpm', 'keyerWpm'],
};

/**
 * Complete application settings: the settings of every item plus the common
 * ones. To add a setting, add it to the model of the item that owns it; to add
 * an item, extend this interface and the two compositions below.
 *
 * All settings are persisted per-device-configuration (see StoredProfile).
 */
export interface AppSettings extends
  CwDetectorSettings, CameraInputSettings, SerialOutputSettings, SerialInputSettings,
  WinkeyerSettings, RtdbOutputSettings, SidetoneSettings, VibrationSettings, FlashlightSettings, EncoderSettings,
  KeyboardKeyerSettings, MouseKeyerSettings, TouchKeyerSettings, MidiInputSettings, MidiOutputSettings,
  RtdbInputSettings, SpriteKeySettings, TextBlurSettings, ShowProsignsSettings, ProsignActionsSettings,
  FarnsworthSettings, StartCountdownSettings, PracticeSettings, SendPracticeSettings, EmojisSettings, MicBiasInputSettings, KeyboardShortcutsSettings, CommonSettings {}

export const DEFAULT_SETTINGS: AppSettings = {
  ...CW_DETECTOR_DEFAULTS,
  ...CAMERA_INPUT_DEFAULTS,
  ...SERIAL_OUTPUT_DEFAULTS,
  ...SERIAL_INPUT_DEFAULTS,
  ...WINKEYER_DEFAULTS,
  ...RTDB_OUTPUT_DEFAULTS,
  ...SIDETONE_DEFAULTS,
  ...VIBRATION_DEFAULTS,
  ...FLASHLIGHT_DEFAULTS,
  ...ENCODER_DEFAULTS,
  ...KEYBOARD_KEYER_DEFAULTS,
  ...MOUSE_KEYER_DEFAULTS,
  ...TOUCH_KEYER_DEFAULTS,
  ...MIDI_INPUT_DEFAULTS,
  ...MIDI_OUTPUT_DEFAULTS,
  ...RTDB_INPUT_DEFAULTS,
  ...SPRITE_KEY_DEFAULTS,
  ...TEXT_BLUR_DEFAULTS,
  ...SHOW_PROSIGNS_DEFAULTS,
  ...PROSIGN_ACTIONS_DEFAULTS,
  ...FARNSWORTH_DEFAULTS,
  ...START_COUNTDOWN_DEFAULTS,
  ...PRACTICE_DEFAULTS,
  ...SEND_PRACTICE_DEFAULTS,
  ...EMOJIS_DEFAULTS,
  ...MIC_BIAS_INPUT_DEFAULTS,
  ...KEYBOARD_SHORTCUTS_DEFAULTS,
  ...COMMON_DEFAULTS,
};

/** How preset and settings-file values are checked, combined from every item. */
export const SETTINGS_FIELD_RULES = mergeFieldRules(
  CW_DETECTOR_FIELD_RULES, CAMERA_INPUT_FIELD_RULES, SERIAL_OUTPUT_FIELD_RULES,
  SERIAL_INPUT_FIELD_RULES, WINKEYER_FIELD_RULES, RTDB_OUTPUT_FIELD_RULES, SIDETONE_FIELD_RULES,
  VIBRATION_FIELD_RULES, FLASHLIGHT_FIELD_RULES, ENCODER_FIELD_RULES, KEYBOARD_KEYER_FIELD_RULES, MOUSE_KEYER_FIELD_RULES,
  TOUCH_KEYER_FIELD_RULES, MIDI_INPUT_FIELD_RULES, MIDI_OUTPUT_FIELD_RULES, RTDB_INPUT_FIELD_RULES,
  SPRITE_KEY_FIELD_RULES, TEXT_BLUR_FIELD_RULES, PROSIGN_ACTIONS_FIELD_RULES, FARNSWORTH_FIELD_RULES,
  START_COUNTDOWN_FIELD_RULES, PRACTICE_FIELD_RULES, SEND_PRACTICE_FIELD_RULES, EMOJIS_FIELD_RULES, MIC_BIAS_INPUT_FIELD_RULES, KEYBOARD_SHORTCUTS_FIELD_RULES, COMMON_FIELD_RULES,
);

/**
 * Stored profile: settings + device label map.
 *
 * Device IDs change across browser sessions, so we also store the
 * human-readable label of each selected device. On reload, labels
 * are matched against current devices to remap IDs correctly.
 */
interface StoredProfile {
  settings: AppSettings;
  deviceLabels: Record<string, string>;
}

/** Settings keys that contain device IDs (need label-based remapping) */
const DEVICE_SETTINGS_KEYS: (keyof AppSettings)[] = [
  'cwInputDeviceId',
  'sidetoneOutputDeviceId',
];

const PROFILES_KEY = 'morseProfiles';

/**
 * Display settings of the fullscreen conversation modal, as one read-only view
 * of the `fullscreen*` fields of AppSettings (so they are saved with the profile
 * and included in presets).
 */
export interface ModalDisplaySettings {
  fontSize: number;               // px
  fontBold: boolean;
  lineSpacing: number;            // em — row spacing (line-height + margin between lines)
  rxForeground: string;           // hex colour
  rxBackground: string;
  txForeground: string;
  txBackground: string;
  bufferForeground: string;       // unsent/buffered text colour
  sendingForeground: string;      // currently transmitting char colour
}

/**
 * Smallest row spacing the full-screen view uses (em). Together with the 1.15 base line height it
 * makes rows 1.15 em high with no extra gap between them, so letters of two lines do not touch.
 */
export const MIN_FULLSCREEN_LINE_SPACING = -0.3;

/** AppSettings field behind each display setting. */
const MODAL_DISPLAY_FIELDS: Record<keyof ModalDisplaySettings, keyof AppSettings> = {
  fontSize: 'fullscreenFontSize',
  fontBold: 'fullscreenFontBold',
  lineSpacing: 'fullscreenLineSpacing',
  rxForeground: 'fullscreenRxForeground',
  rxBackground: 'fullscreenRxBackground',
  txForeground: 'fullscreenTxForeground',
  txBackground: 'fullscreenTxBackground',
  bufferForeground: 'fullscreenBufferForeground',
  sendingForeground: 'fullscreenSendingForeground',
};

/**
 * Settings Service — centralized configuration store.
 *
 * Responsibilities:
 *  - Holds all application settings as reactive Angular signals
 *  - Per-device profile management: saves/loads settings keyed by device
 *    fingerprint (so different USB sound card combos get different configs)
 *  - Device ID remapping: stores device labels and re-resolves IDs on reload
 *  - Channel conflict detection: warns when outputs overlap on same channel
 *  - Fullscreen modal display settings as a view over the common settings
 *
 * What each setting is, its default and its allowed values belong to the item
 * model that owns it (`components/settings-items/<item>/<item>-item.model.ts`).
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  readonly settings = signal<AppSettings>({ ...DEFAULT_SETTINGS });

  constructor() {
    // Made-up prosigns used as emoji triggers (e.g. <XY>) are keyed and recognised like built-in ones
    effect(() => {
      const s = this.settings();
      registerCustomProsigns(s.emojisEnabled ? s.emojiMappings.filter(m => m.enabled).map(m => m.match) : []);
    });
  }

  /**
   * Temporary replacement for some fullscreen display values (Vintage Look). It is never saved or
   * included in presets: clearing it brings back the colours set in the fullscreen menu.
   */
  readonly modalDisplayOverride = signal<Partial<ModalDisplaySettings> | null>(null);

  /** Fullscreen display settings: a read-only view of the `fullscreen*` fields of `settings`, plus any temporary override */
  readonly modalDisplay = computed<ModalDisplaySettings>(() => {
    const s = this.settings();
    return {
      fontSize: s.fullscreenFontSize,
      fontBold: s.fullscreenFontBold,
      lineSpacing: Math.max(s.fullscreenLineSpacing, MIN_FULLSCREEN_LINE_SPACING),
      rxForeground: s.fullscreenRxForeground,
      rxBackground: s.fullscreenRxBackground,
      txForeground: s.fullscreenTxForeground,
      txBackground: s.fullscreenTxBackground,
      bufferForeground: s.fullscreenBufferForeground,
      sendingForeground: s.fullscreenSendingForeground,
      ...this.modalDisplayOverride(),
    };
  });

  /** True when in-memory settings differ from last save */
  readonly isDirty = signal(false);

  /** The saved settings the live ones are compared with; null when no profile is saved for this device */
  private savedBaseline: AppSettings | null = null;

  /** True when no saved profile exists for the current device configuration */
  readonly needsValidation = signal(false);

  /**
   * True once the start-up profile lookup has finished (a profile loaded, none found, or no device
   * fingerprint available). Until then `settings` only holds defaults, so UI that depends on a saved
   * choice (the main screen touch keyer: straight key or paddle) waits for it.
   */
  readonly profileLoaded = signal(false);

  /** Current device fingerprint (set after enumeration) */
  readonly currentFingerprint = signal('');

  /** Pre-computed morse timing durations for each WPM setting */
  readonly rxDecoderTimings = computed(() => timingsFromWpm(this.settings().rxDecoderWpm));
  readonly txDecoderTimings = computed(() => timingsFromWpm(this.settings().txDecoderWpm));
  readonly encoderTimings = computed(() => timingsFromWpm(this.settings().encoderWpm));
  readonly keyerTimings = computed(() => timingsFromWpm(this.settings().keyerWpm));

  /**
   * Update fullscreen display settings in memory. Like other settings they are
   * saved with the profile by `save()`, which the caller runs afterwards.
   */
  updateModalDisplay(patch: Partial<ModalDisplaySettings>): void {
    const mapped: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(patch)) {
      mapped[MODAL_DISPLAY_FIELDS[key as keyof ModalDisplaySettings]] = value;
    }
    this.update(mapped as Partial<AppSettings>);
  }

  /** Update in-memory settings (does NOT persist — use save() for that) */
  update(patch: Partial<AppSettings>): void {
    this.settings.set({ ...this.settings(), ...patch });
    this.refreshDirty();
  }

  /**
   * Update settings and store just those keys in the saved profile of this device, for changes made
   * on the main screen that should stick at once (the Mode select). Other unsaved edits stay unsaved.
   * Without a saved profile (a new device) the change stays in memory like any other.
   */
  updateAndPersist(patch: Partial<AppSettings>): void {
    this.update(patch);
    const fp = this.currentFingerprint();
    if (!fp || !this.savedBaseline) return;
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      const profiles: Record<string, StoredProfile> = raw ? JSON.parse(raw) : {};
      const profile = profiles[fp];
      if (!profile) return;
      profile.settings = { ...profile.settings, ...patch };
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      return;
    }
    this.savedBaseline = { ...this.savedBaseline, ...patch };
    this.refreshDirty();
  }

  private readonly deviceService = inject(AudioDeviceService);

  /**
   * Like `updateAndPersist()`, and when this device has no saved profile yet the profile is created (the whole live
   * settings are saved), so progress made on the main screen is kept without a visit to Settings. Without a device
   * fingerprint (no profile can exist yet) the change stays in memory.
   */
  updateAndSaveProfile(patch: Partial<AppSettings>): void {
    this.update(patch);
    if (!this.currentFingerprint()) return;
    if (this.savedBaseline) this.updateAndPersist(patch);
    else this.save(this.deviceService.inputDevices(), this.deviceService.outputDevices());
  }

  /** Unsaved changes exist only while the live settings differ from the saved profile, so undoing a change by hand clears the flag */
  private refreshDirty(): void {
    const baseline = this.savedBaseline;
    if (!baseline || this.needsValidation()) {
      this.isDirty.set(true);
      return;
    }
    const live = this.settings() as unknown as Record<string, unknown>;
    const same = Object.entries(baseline as unknown as Record<string, unknown>)
      .every(([key, value]) => live[key] === value || JSON.stringify(live[key]) === JSON.stringify(value));
    this.isDirty.set(!same);
  }

  /**
   * Try to load a saved settings profile for the given device fingerprint.
   * Remaps stored device IDs to current session IDs using labels. Settings
   * missing from the stored profile take their default.
   * @returns true if a profile was found and loaded
   */
  loadForFingerprint(
    fingerprint: string,
    currentInputs: { deviceId: string; label: string }[],
    currentOutputs: { deviceId: string; label: string }[],
  ): boolean {
    this.currentFingerprint.set(fingerprint);
    const profiles = this._getProfiles();
    const profile = profiles[fingerprint];

    if (profile) {
      const loaded = this._remapProfile(profile, currentInputs, currentOutputs);
      this.settings.set(loaded);
      this.savedBaseline = structuredClone(loaded);
      this.isDirty.set(false);
      this.needsValidation.set(false);
      this.profileLoaded.set(true);
      return true;
    }

    // No profile found — reset device IDs to 'default' so selects show correctly
    const s = this.settings();
    const resetPatch: Partial<AppSettings> = {};
    for (const key of DEVICE_SETTINGS_KEYS) {
      if ((s as any)[key] && (s as any)[key] !== 'default') {
        (resetPatch as any)[key] = 'default';
      }
    }
    if (Object.keys(resetPatch).length) {
      this.settings.set({ ...s, ...resetPatch });
    }
    this.savedBaseline = null;
    this.needsValidation.set(true);
    this.isDirty.set(true);
    this.profileLoaded.set(true);
    return false;
  }

  /**
   * Persist current settings for the current device fingerprint.
   * Stores device labels alongside IDs so they can be remapped on reload.
   */
  save(
    currentInputs: { deviceId: string; label: string }[],
    currentOutputs: { deviceId: string; label: string }[],
  ): SettingsSaveResult {
    const fp = this.currentFingerprint();
    if (!fp) return 'no-profile';

    const s = this.settings();
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      const profiles: Record<string, StoredProfile> = raw ? JSON.parse(raw) : {};
      const deviceLabels: Record<string, string> = {};
      for (const key of DEVICE_SETTINGS_KEYS) {
        const did = (s as any)[key] as string;
        if (!did || did === 'default') {
          deviceLabels[key] = 'System Default';
        } else {
          const isInput = key === 'cwInputDeviceId';
          const devices = isInput ? currentInputs : currentOutputs;
          deviceLabels[key] = devices.find(d => d.deviceId === did)?.label ?? 'Unknown';
        }
      }

      profiles[fp] = { settings: { ...s }, deviceLabels };
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch {
      return 'storage-error';
    }

    this.savedBaseline = structuredClone(s);
    this.isDirty.set(false);
    this.needsValidation.set(false);
    return 'saved';
  }

  /** Stored device ids are remapped to this session's ids by label; missing settings take their default */
  private _remapProfile(
    profile: StoredProfile,
    currentInputs: { deviceId: string; label: string }[],
    currentOutputs: { deviceId: string; label: string }[],
  ): AppSettings {
    const remapped = { ...profile.settings };
    for (const key of DEVICE_SETTINGS_KEYS) {
      const savedLabel = profile.deviceLabels[key];
      if (savedLabel && savedLabel !== 'System Default') {
        const isInput = key === 'cwInputDeviceId';
        const devices = isInput ? currentInputs : currentOutputs;
        const match = devices.find(d => d.label === savedLabel);
        (remapped as any)[key] = match ? match.deviceId : 'default';
      }
    }
    const settings = { ...DEFAULT_SETTINGS, ...remapped };
    return { ...settings, midiOutputMappings: settings.midiOutputMappings.map(upgradeMidiOutputMapping) };
  }

  /** The last saved settings for the current device, or null when none are saved. Changes nothing. */
  peekSavedSettings(
    currentInputs: { deviceId: string; label: string }[],
    currentOutputs: { deviceId: string; label: string }[],
  ): AppSettings | null {
    const profile = this._getProfiles()[this.currentFingerprint()];
    return profile ? this._remapProfile(profile, currentInputs, currentOutputs) : null;
  }

  /**
   * Discard unsaved changes by restoring the last saved settings for the
   * current device. Returns the restored settings, or null when nothing is saved.
   */
  revertToSaved(
    currentInputs: { deviceId: string; label: string }[],
    currentOutputs: { deviceId: string; label: string }[],
  ): AppSettings | null {
    const saved = this.peekSavedSettings(currentInputs, currentOutputs);
    if (!saved) return null;
    this.settings.set(saved);
    this.savedBaseline = structuredClone(saved);
    this.isDirty.set(false);
    this.needsValidation.set(false);
    return saved;
  }

  /** True when there are unsaved changes and a saved profile exists to go back to */
  readonly canRevert = computed(() =>
    this.isDirty() && !this.needsValidation() && this.currentFingerprint() !== '');

  /** Clear the unsaved flag when the live settings turn out to match the saved profile again */
  clearDirtyIfSaved(
    currentInputs: { deviceId: string; label: string }[],
    currentOutputs: { deviceId: string; label: string }[],
  ): void {
    const saved = this.peekSavedSettings(currentInputs, currentOutputs);
    if (!saved || this.needsValidation()) return;
    const live = this.settings() as unknown as Record<string, unknown>;
    const same = Object.entries(saved as unknown as Record<string, unknown>)
      .every(([key, value]) => JSON.stringify(live[key]) === JSON.stringify(value));
    if (same) this.isDirty.set(false);
  }

  resetToDefaults(): void {
    this.settings.set({ ...DEFAULT_SETTINGS });
    this.isDirty.set(true);
  }

  /**
   * Delete every saved per-device profile (device labels and RTDB channel secrets included).
   * The device then looks new: nothing is saved until the user presses Save.
   */
  deleteSavedProfiles(): void {
    try {
      localStorage.removeItem(PROFILES_KEY);
    } catch {
      // Storage may be blocked: nothing is stored then
    }
    this.savedBaseline = null;
    this.needsValidation.set(true);
    this.isDirty.set(true);
  }

  getDefaults(): AppSettings {
    return { ...DEFAULT_SETTINGS };
  }

  private _getProfiles(): Record<string, StoredProfile> {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }
}
