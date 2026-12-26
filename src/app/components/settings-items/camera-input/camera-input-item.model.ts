/**
 * Morse Code Studio
 */

import { DECODER_SOURCES, DecoderSource, SettingsFieldRules } from '../../../services/settings-common';
import { ItemDescriptor, labelledReview } from '../item-descriptor';

/** The size of the detection circle (percent of the picture's shorter side) */
export const CAMERA_SIZE_MIN = 2;
export const CAMERA_SIZE_MAX = 60;

/** The zoom range of the Video Decoder (1 = none) */
export const CAMERA_ZOOM_MIN = 1;
export const CAMERA_ZOOM_MAX = 10;

/**
 * Exposure of the camera: `fast` (shown as "Manual"; the stored id is historical) fixes the exposure time (where the
 * camera allows it), which gives a blinking light sharp edges and keeps the camera's automatic exposure from adapting
 * to it; `auto` leaves the exposure to the camera (better in a dim scene).
 */
export const CAMERA_EXPOSURES = ['fast', 'auto'] as const;
export type CameraExposure = typeof CAMERA_EXPOSURES[number];

/** Manual exposure: the level is in thirds of a stop from 4 ms (0), so every step changes the brightness equally */
export const CAMERA_EXPOSURE_LEVEL_MIN = -9;
export const CAMERA_EXPOSURE_LEVEL_MAX = 9;
const CAMERA_EXPOSURE_BASE_MS = 4;

/** The manual exposure time in ms for a level (4 ms at 0, about 0.5 ms at -9, 32 ms at +9) */
export function cameraExposureMs(level: number): number {
  return CAMERA_EXPOSURE_BASE_MS * Math.pow(2, level / 3);
}

/** The settings the Video Decoder (Morse by light, through the camera) item owns. */
export interface CameraInputSettings {
  /** The Video Decoder is set up and offered in the main screen's Mode list (it does not watch by itself) */
  cameraInputEnabled: boolean;
  /** The Video Decoder is watching: chosen in the Mode list (see `cameraDecoderOn`); saved at once, like the mode */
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
  /** Manual exposure level, in thirds of a stop from 4 ms: negative is darker and sharper, positive brighter */
  cameraInputExposureLevel: number;
  /** Brighten the dark Manual-exposure picture in the full-screen camera view (screen only) */
  cameraInputBrighten: boolean;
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
  cameraInputExposureLevel: 0,
  cameraInputBrighten: true,
  cameraInputName: '',
  cameraInputColor: '',
};

export const CAMERA_INPUT_FIELD_RULES: SettingsFieldRules = {
  enums: { cameraInputSource: DECODER_SOURCES, cameraInputExposure: CAMERA_EXPOSURES },
  ranges: {
    cameraInputSize: [CAMERA_SIZE_MIN, CAMERA_SIZE_MAX],
    cameraInputZoom: [CAMERA_ZOOM_MIN, CAMERA_ZOOM_MAX],
    cameraInputExposureLevel: [CAMERA_EXPOSURE_LEVEL_MIN, CAMERA_EXPOSURE_LEVEL_MAX],
  },
  integers: ['cameraInputExposureLevel'],
};

/** What the Video Decoder item edits and says in a review. */
export const CAMERA_INPUT_DESCRIPTOR: ItemDescriptor = {
  id: 'camera-input',
  keys: [
    'cameraInputEnabled', 'cameraDecoderActive', 'cameraInputSource', 'cameraInputDeviceId', 'cameraInputSize',
    'cameraInputZoom', 'cameraInputExposure', 'cameraInputExposureLevel', 'cameraInputBrighten', 'cameraInputName',
    'cameraInputColor',
  ],
  validate: () => [],
  review: labelledReview({
    cameraInputEnabled: 'Video Decoder in the Mode list',
    cameraDecoderActive: 'Video Decoder watching',
    cameraInputSource: 'Video Decoder used for',
    cameraInputDeviceId: 'Camera',
    cameraInputSize: 'Camera detection circle size (%)',
    cameraInputZoom: 'Camera zoom',
    cameraInputExposure: 'Camera exposure',
    cameraInputExposureLevel: 'Camera manual exposure level',
    cameraInputBrighten: 'Brighten the camera view',
    cameraInputName: 'Video Decoder name',
    cameraInputColor: 'Video Decoder colour',
  }),
};
