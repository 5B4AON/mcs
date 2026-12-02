/**
 * Morse Code Studio
 */

import { DECODER_SOURCES, DecoderSource, SettingsFieldRules } from '../../../services/settings-common';
import { ItemDescriptor, labelledReview } from '../item-descriptor';

/** The size of the detection circle (percent of the picture's shorter side) */
export const CAMERA_SIZE_MIN = 2;
export const CAMERA_SIZE_MAX = 60;

/** The zoom range of the Camera Input (1 = none) */
export const CAMERA_ZOOM_MIN = 1;
export const CAMERA_ZOOM_MAX = 10;

/**
 * Exposure of the camera: `fast` fixes a short exposure (where the camera allows it), which gives a blinking light
 * sharp edges and keeps the camera's automatic exposure from adapting to it; `auto` leaves the exposure to the camera
 * (better in a dim scene).
 */
export const CAMERA_EXPOSURES = ['fast', 'auto'] as const;
export type CameraExposure = typeof CAMERA_EXPOSURES[number];

/** The settings the Camera Input (Morse by light, through the camera) item owns. */
export interface CameraInputSettings {
  /** The camera decoder is set up and offered in the main screen's Mode list (it does not watch by itself) */
  cameraInputEnabled: boolean;
  /** The camera decoder is watching: chosen in the Mode list (see `cameraDecoderOn`); saved at once, like the mode */
  cameraDecoderActive: boolean;
  /** Decoder source: which calibration pool the camera feeds ('rx' or 'tx') */
  cameraInputSource: DecoderSource;
  /** The camera to use; empty = the default (rear) camera */
  cameraInputDeviceId: string;
  /** Diameter of the detection circle, percent of the picture's shorter side */
  cameraInputSize: number;
  /** Zoom of the picture (1 = none): in the camera where it can, otherwise digital */
  cameraInputZoom: number;
  cameraInputExposure: CameraExposure;
  /** Optional display name (e.g. callsign) — triggers line breaks in conversation views */
  cameraInputName: string;
  /** Optional text color (CSS color string) — overrides RX/TX default in fullscreen views */
  cameraInputColor: string;
}

export const CAMERA_INPUT_DEFAULTS: CameraInputSettings = {
  cameraInputEnabled: false,
  cameraDecoderActive: false,
  cameraInputSource: 'rx',
  cameraInputDeviceId: '',
  cameraInputSize: 10,
  cameraInputZoom: 1,
  cameraInputExposure: 'fast',
  cameraInputName: '',
  cameraInputColor: '',
};

export const CAMERA_INPUT_FIELD_RULES: SettingsFieldRules = {
  enums: { cameraInputSource: DECODER_SOURCES, cameraInputExposure: CAMERA_EXPOSURES },
  ranges: { cameraInputSize: [CAMERA_SIZE_MIN, CAMERA_SIZE_MAX], cameraInputZoom: [CAMERA_ZOOM_MIN, CAMERA_ZOOM_MAX] },
};

/** What the Camera Input item edits and says in a review. */
export const CAMERA_INPUT_DESCRIPTOR: ItemDescriptor = {
  id: 'camera-input',
  keys: [
    'cameraInputEnabled', 'cameraDecoderActive', 'cameraInputSource', 'cameraInputDeviceId', 'cameraInputSize',
    'cameraInputZoom', 'cameraInputExposure', 'cameraInputName', 'cameraInputColor',
  ],
  validate: () => [],
  review: labelledReview({
    cameraInputEnabled: 'Camera decoder in the Mode list',
    cameraDecoderActive: 'Camera decoder watching',
    cameraInputSource: 'Camera input used for',
    cameraInputDeviceId: 'Camera',
    cameraInputSize: 'Camera detection circle size (%)',
    cameraInputZoom: 'Camera zoom',
    cameraInputExposure: 'Camera exposure',
    cameraInputName: 'Camera input name',
    cameraInputColor: 'Camera input colour',
  }),
};
