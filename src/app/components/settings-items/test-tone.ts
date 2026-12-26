/**
 * Morse Code Studio
 */

import { ExampleTone } from '../../services/example-tone';

/** What a draft test tone should sound like. */
export interface TestToneOptions {
  frequency: number;
  /** 0..1 */
  amplitude: number;
  channel: 'left' | 'right' | 'both';
  /** Output device id, or 'default' */
  deviceId: string;
  durationMs?: number;
}

/**
 * Play a short tone on its own audio context.
 *
 * Wizards keep choices as a draft, so the running audio engine (which still
 * uses the live settings) cannot play them. This helper uses a throwaway
 * tone, routed to the chosen device and channel, and closes it afterwards.
 * Call it from a click so the browser allows audio.
 */
export async function playTestTone(options: TestToneOptions): Promise<void> {
  // A little headroom so a full-scale tone cannot clip in the sound card or the operating system's mixer
  const tone = new ExampleTone({
    frequency: options.frequency,
    level: options.amplitude * 0.89,
    channel: options.channel,
    deviceId: options.deviceId,
  });
  const durationS = (options.durationMs ?? 1000) / 1000;
  await tone.ready();
  tone.play([{ start: 0, end: durationS }]);
  setTimeout(() => tone.close(), (durationS + tone.tail + .1) * 1000);
}
