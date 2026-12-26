/**
 * Morse Code Studio
 */

/** The fixed pitch of the lesson examples */
const EXAMPLE_TONE_HZ = 650;
/** The fixed level of the lesson examples: headroom, so a phone speaker or the system mixer is not driven into distortion */
const EXAMPLE_TONE_LEVEL = 0.8;
/** Time constant of a mark's rise and fall, as for the sidetone's placed tones */
const RAMP_S = 0.003;
/** How far a new context's clock must move before a phone can be trusted to be playing */
const WARM_UP_S = 0.25;
const WARM_UP_TIMEOUT_MS = 1500;
/** Placed marks start this far ahead (the sidetone's keep-alive needs it to fade out) */
const LEAD_S = 0.06;

/** A mark of sound, in seconds from the start of the example */
export interface ToneMark {
  start: number;
  end: number;
}

export interface ExampleToneOptions {
  frequency?: number;
  /** 0..1 */
  level?: number;
  channel?: 'left' | 'right' | 'both';
  /** Output device id, or 'default' */
  deviceId?: string;
}

/**
 * A tone on its own audio context, for lesson examples and test sounds that must not touch the encoder
 * or the operating outputs. It is set up like the live sidetone (48 kHz, stereo destination that is not
 * up- or down-mixed, exponential rise and fall). Keep it open while it may be used again; `close()` it after.
 */
export class ExampleTone {
  private readonly context = new AudioContext({ sampleRate: 48000 });
  private readonly gain: GainNode;
  private readonly level: number;
  private readonly routed: Promise<void>;

  constructor(options: ExampleToneOptions = {}) {
    const ctx = this.context;
    this.level = options.level ?? EXAMPLE_TONE_LEVEL;
    ctx.destination.channelCount = 2;
    ctx.destination.channelCountMode = 'explicit';
    ctx.destination.channelInterpretation = 'discrete';

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = options.frequency ?? EXAMPLE_TONE_HZ;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    const merger = ctx.createChannelMerger(2);
    const channel = options.channel ?? 'both';
    osc.connect(this.gain);
    if (channel !== 'right') this.gain.connect(merger, 0, 0);
    if (channel !== 'left') this.gain.connect(merger, 0, 1);
    merger.connect(ctx.destination);
    osc.start();

    // Not every browser can route a context to a device; the default one is used then
    const sink = ctx as AudioContext & { setSinkId?: (id: string) => Promise<void> };
    this.routed = options.deviceId && options.deviceId !== 'default' && sink.setSinkId
      ? sink.setSinkId(options.deviceId).catch(() => {})
      : Promise.resolve();
  }

  /** The context's clock (seconds) */
  get time(): number {
    return this.context.currentTime;
  }

  /** How long after its scheduled end a mark may still be on its way to the speaker (seconds) */
  get tail(): number {
    return .1 + (this.context.baseLatency ?? 0) + (this.context.outputLatency ?? 0);
  }

  /** Start the context. Call it from a user action: browsers refuse otherwise. */
  async resume(): Promise<void> {
    if (this.context.state !== 'running') await this.context.resume();
  }

  /** `resume()`, then wait until a context that has only just started has really been playing for a moment */
  async ready(): Promise<void> {
    const from = this.context.state === 'running' ? 0 : this.context.currentTime;
    await Promise.all([this.resume(), this.routed]);
    const deadline = performance.now() + WARM_UP_TIMEOUT_MS;
    while (this.context.state !== 'closed' && this.context.currentTime - from < WARM_UP_S && performance.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }
  }

  /** Place the marks on the audio clock. Returns the clock time of the example's start. */
  play(marks: readonly ToneMark[]): number {
    const gain = this.gain.gain;
    const origin = this.context.currentTime + LEAD_S;
    gain.cancelScheduledValues(this.context.currentTime);
    marks.forEach((mark, i) => {
      const end = origin + mark.end;
      gain.setTargetAtTime(this.level, origin + mark.start, RAMP_S);
      gain.setTargetAtTime(0, end, RAMP_S);
      // Snap to exactly 0 (an exponential fade never gets there) unless the next mark comes first
      const next = marks[i + 1];
      if (!next || next.start - mark.end > RAMP_S * 10) gain.setValueAtTime(0, end + RAMP_S * 10);
    });
    return origin;
  }

  /** Switch the tone on or off now; off also drops any placed marks */
  set(on: boolean): void {
    const gain = this.gain.gain;
    const now = this.context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(on ? this.level : 0, now, RAMP_S);
    if (!on) gain.setValueAtTime(0, now + RAMP_S * 10);
  }

  close(): void {
    if (this.context.state !== 'closed') void this.context.close();
  }
}
