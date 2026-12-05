/**
 * Morse Code Studio
 */

import { AppSettings } from '../../../services/settings.service';
import { all, answerIncludes, answerIs, not, settingIs } from '../engine/conditions';
import { Condition, ConditionContext, WizardFlow } from '../engine/flow-types';
import { MOBILE_DEVICE, WAKE_LOCK_SUPPORTED, cameraPresent } from './device-support';
import { leavePracticeForced, leavePracticeStep, speedStep } from './shared-steps';

const ROUTES = 'light-routes';
const KEEP_SCREEN_ON = 'keep-screen-on';
const FLASH_SAFE = 'flash-safe';

const sending: Condition = answerIncludes(ROUTES, 'send');
const reading: Condition = answerIncludes(ROUTES, 'read');

/** A phone or tablet that can hold a screen wake lock and does not yet: the camera stops when the screen locks */
const offerKeepScreenOn: Condition = all(
  () => WAKE_LOCK_SUPPORTED && MOBILE_DEVICE,
  settingIs('wakeLockEnabled', false),
);

/** Flashing the whole screen is chosen and the flash is on */
const wholeScreen: Condition = all(sending, settingIs('flashlightMethod', 'screen'));

const routeLine = (on: boolean, what: string) => `${what} ${on ? 'on' : 'off'}`;

/**
 * Goal "Communicate using light": send Morse as light (the Flashlight Output: the phone's rear flashlight or the
 * whole screen) and/or read it from a blinking light the camera sees (the Camera Input), either or both. A question
 * decides which route is set up and which steps follow; at Apply a route you did not tick is switched off.
 * Sending is switched on (`flashlightEnabled`); reading only sets the camera decoder up (`cameraInputEnabled`, so
 * "Camera Decoder" appears in the Mode list): the wizard never flashes anything and does not open the camera itself.
 * After Apply (`startsCameraDecoder`) the app chooses Camera Decoder in the Mode list exactly as the user would
 * (its questions, then the browser's camera permission). The setting `cameraDecoderActive` is not forced on because
 * the app would switch it straight back off without the camera permission.
 * Flashing the whole screen needs a photosensitivity acknowledgement here (live Settings asks the same question).
 */
export const LIGHT_FLOW: WizardFlow = {
  id: 'light',
  title: 'Communicate using light',
  goal: 'light',
  forced: [
    {
      key: 'flashlightEnabled',
      value: sending,
      label: ctx => routeLine(sending(ctx), 'Flashlight output'),
    },
    {
      key: 'cameraInputEnabled',
      value: reading,
      label: ctx => routeLine(reading(ctx), 'Camera input in the Mode list'),
    },
    {
      key: 'cameraDecoderActive',
      value: false,
      label: 'Camera decoder stopped',
      when: all(not(reading), settingIs('cameraDecoderActive', true)),
    },
    ...leavePracticeForced(),
    {
      key: 'wakeLockEnabled',
      value: true,
      label: 'Keep the screen on',
      when: all(reading, offerKeepScreenOn, answerIs(KEEP_SCREEN_ON, 'yes')),
    },
  ],
  startsCameraDecoder: all(reading, () => cameraPresent()),
  summary: (ctx: ConditionContext) => [
    ...(sending(ctx)
      ? [ctx.settings.flashlightMethod === 'torch'
        ? 'Morse you send, or receive, flashes the phone\'s rear flashlight.'
        : 'Morse you send, or receive, flashes the whole screen white (best in the full screen view).']
      : ['The flashlight output is switched off.']),
    ...(reading(ctx)
      ? ['The Mode list switches to Camera Decoder when you apply: the browser asks for the camera then. Choosing another mode stops it.']
      : ['The camera decoder is not set up.']),
  ],
  steps: [
    leavePracticeStep('The camera decoder does not run in the practice modes, and a practice mode keeps what it plays on this device.'),
    {
      id: 'routes',
      title: 'What do you want to do with light?',
      intro: 'Tick either or both. Nothing flashes and no camera opens until you use them.',
      helpSection: 's8-7',
      questions: [{
        id: ROUTES,
        label: 'With light, I want to',
        kind: 'multi',
        default: [],
        defaultFrom: (s: AppSettings) => [
          ...(s.flashlightEnabled ? ['send'] : []),
          ...(s.cameraInputEnabled && cameraPresent() ? ['read'] : []),
        ],
        optionsFrom: () => [
          {
            value: 'send',
            label: 'Send',
            hint: 'The phone\'s rear flashlight, or the whole screen, flashes while the key is down.',
          },
          cameraPresent()
            ? {
              value: 'read',
              label: 'Copy',
              hint: 'The camera watches a blinking light, such as a signal lamp or another phone, and decodes it.',
            }
            : {
              value: 'read',
              label: 'Copy',
              hint: 'Not available on this device: no camera was found.',
              disabled: true,
            },
        ],
      }],
      validate: ctx => Array.isArray(ctx.answers[ROUTES]) && ctx.answers[ROUTES].length
        ? []
        : ['Tick at least one: send or read Morse with light.'],
    },
    {
      id: 'flashlight',
      title: 'Send Morse with light',
      intro: 'Choose which light flashes and for what. Only one light is used at a time.',
      helpSection: 's8-7',
      when: sending,
      items: [{ item: 'flashlight' }],
    },
    {
      id: 'flashSafety',
      title: 'Flashing the whole screen',
      intro: 'Flashing light can trigger seizures in people with photosensitive epilepsy. The screen flashes at the speed of your Morse, so a slower speed is gentler.',
      helpSection: 's8-7',
      when: wholeScreen,
      questions: [{
        id: FLASH_SAFE,
        label: 'Is flashing the whole screen fine for everyone who will see it?',
        kind: 'single',
        default: 'no',
        options: [
          { value: 'yes', label: 'Yes, flash the whole screen' },
          { value: 'no', label: 'Not sure yet', hint: 'Go back and choose the rear flashlight, or tick only reading.' },
        ],
      }],
      validate: ctx => ctx.answers[FLASH_SAFE] === 'yes' ? [] : ['Confirm that flashing the whole screen is fine, or go back and choose another light.'],
    },
    speedStep({ encoder: true }, {
      when: sending,
      intro: 'The light flashes at your Encoder speed when you type or send text. The rear flashlight follows up to about 20 WPM; the whole screen can go faster.',
    }),
    {
      id: 'camera',
      title: 'Read Morse from light',
      intro: 'Choose the camera and how it reads. You aim it later: on the main screen choose Camera Decoder in the Mode list, then tap the small camera picture in the scope to open the full-screen view.',
      helpSection: 's7-11',
      when: reading,
      items: [{ item: 'camera-input' }],
    },
    {
      id: 'keep-screen-on',
      title: 'Keep the screen on?',
      intro: 'The camera decoder watches through the camera. When the screen dims or locks, a phone or tablet usually pauses the page and the camera, so decoding would stop.',
      helpSection: 's11-3-wake-lock',
      when: all(reading, offerKeepScreenOn),
      questions: [{
        id: KEEP_SCREEN_ON,
        label: 'Keep the screen on while the app is open?',
        kind: 'single',
        default: 'yes',
        options: [
          { value: 'yes', label: 'Yes, keep the screen on', hint: 'You can change this later in Settings → Other → Screen Settings.' },
          { value: 'no', label: 'No, let the screen turn off', hint: 'Decoding stops while the screen is off.' },
        ],
      }],
    },
  ],
};
