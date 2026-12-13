/**
 * Morse Code Studio
 */

import { Component, OnDestroy, computed, effect, inject, input, output, signal } from '@angular/core';
import { MORSE_TABLE, adjustGapTimings, timingsFromWpm } from '../../../morse-table';
import { AppSettings, SettingsService } from '../../../services/settings.service';
import { cwDecoderOn } from '../../../services/cw-decoder-state';
import { pickPaddleElement } from '../../../services/paddle-pick';
import { msUntil, plannedElementStart } from '../../../services/paddle-timing';
import { kochRoundsHint } from '../../settings-items/practice/practice-ui.utils';

interface Sample {
  label: string;
  letters: string[];
  spaced?: boolean;
}

/** Pages that have sound examples (the wizard asks, to lead with the sound button until something has been played) */
const PAGES_WITH_SOUND = ['mystery', 'silence', 'carrier', 'hands', 'name', 'calling', 'listen', 'koch', 'pace'];
export function slideHasSound(page: string): boolean {
  return PAGES_WITH_SOUND.includes(page);
}

/** How many mystery letters make a set in the Learn listening slide */
const MYSTERY_ROUNDS = 5;

const SAMPLES: Record<string, Sample[]> = {
  mystery: [{ label: 'Listen', letters: ['<SOS>'] }],
  silence: [{ label: 'Hear A', letters: ['A'] }, { label: 'Hear E then T', letters: ['E', 'T'] }],
  carrier: [{ label: 'Hear the receiver', letters: ['K'] }],
  hands: [{ label: 'Straight key: K', letters: ['K'] }, { label: 'Paddle: K', letters: ['K'] }],
  calling: [{ label: 'Hear CQ', letters: ['C', 'Q'] }],
  listen: [{ label: 'Hear K', letters: ['K'] }, { label: 'Hear M', letters: ['M'] }],
  koch: [{ label: 'Meet U', letters: ['U'] }],
  pace: [{ label: 'Normal spacing', letters: ['K', 'M'] }, { label: 'Your spacing', letters: ['K', 'M'], spaced: true }],
};

/** Short speaker-only examples. No connection to the encoder, microphone or operating outputs. */
@Component({
  selector: 'app-listening-slide',
  standalone: true,
  templateUrl: './listening-slide.component.html',
  styleUrls: ['./listening-slide.component.css'],
})
export class ListeningSlideComponent implements OnDestroy {
  readonly page = input.required<string>();
  readonly settings = input.required<AppSettings>();
  /**
   * Whether the slide's buttons have all been pressed once, in order, and nothing waits for an answer: then the wizard's
   * Next is the green button. Until then the one button to press next is green here.
   */
  readonly ready = output<boolean>();
  /** The buttons pressed so far (by label) */
  private readonly pressed = signal<ReadonlySet<string>>(new Set());
  /** The buttons of this slide in the order they are meant to be pressed */
  private readonly sequence = computed<string[]>(() => {
    const labels = this.samples().map(sample => sample.label);
    if (this.page() === 'mystery') labels.push('Reveal');
    if (this.page() === 'listen') labels.push('Mystery');
    return labels;
  });
  /** The next button to press: it is the green one */
  readonly nextLabel = computed(() => this.sequence().find(label => !this.pressed().has(label)) ?? '');
  private readonly readyEffect = effect(() => {
    const ready = slideHasSound(this.page()) && this.nextLabel() === '' && !this.canGuess();
    this.ready.emit(ready);
  });
  readonly roundHint = computed(() => kochRoundsHint(this.settings()));
  /** The name typed on the "Type your name" slide */
  readonly name = signal('');
  /** The letters and digits of the name (anything else has no Morse code here and is skipped) */
  readonly nameLetters = computed(() => [...this.name().toUpperCase()].filter(ch => /^[A-Z0-9]$/.test(ch)));
  readonly samples = computed<Sample[]>(() => this.page() === 'name'
    ? [{ label: 'Hear it', letters: this.nameLetters() }]
    : (SAMPLES[this.page()] ?? []));
  readonly current = signal<Sample | null>(null);
  readonly revealed = signal(false);
  /** The mystery letter of the Learn slide: a new one on every press, five in a row */
  readonly mystery = signal<'K' | 'M'>(Math.random() < 0.5 ? 'K' : 'M');
  readonly rounds = signal<boolean[]>([]);
  readonly score = computed(() => this.rounds().filter(Boolean).length);
  readonly mysteryRounds = MYSTERY_ROUNDS;
  readonly setDone = computed(() => this.rounds().length >= MYSTERY_ROUNDS);
  readonly answer = signal('');
  readonly canGuess = signal(false);
  readonly playing = signal(false);
  readonly error = signal('');
  readonly trace = computed(() => {
    // The name slide follows what is typed until it plays
    const sample = this.page() === 'name' && !this.playing() ? this.samples()[0] : (this.current() ?? this.samples()[0]);
    if (!sample) return [];
    const s = this.settings();
    const speed = this.page() === 'pace' ? s.encoderWpm : this.page() === 'mystery' ? 15 : this.page() === 'carrier' ? 8 : 18;
    const base = timingsFromWpm(speed);
    const t = sample.spaced ? adjustGapTimings(base, speed, s.practiceSource, s) : base;
    let time = 0;
    return sample.letters.flatMap((ch, i) => Array.from(MORSE_TABLE[ch], (mark, j) => {
      time += j > 0 ? t.intraChar : i > 0 ? t.interChar : 0;
      const start = time;
      time += mark === '.' ? t.dit : t.dah;
      return { start, end: time };
    }));
  });
  readonly duration = computed(() => this.trace().at(-1)?.end ?? 0);
  readonly elapsed = signal(0);
  /** The lamp slide's bulb is lit exactly while a mark of the playing example sounds */
  readonly lampOn = computed(() => this.playing() && this.trace().some(mark => this.elapsed() >= mark.start && this.elapsed() < mark.end));
  readonly contact = computed(() => {
    if (!this.playing()) return '';
    const i = this.trace().findIndex(mark => this.elapsed() >= mark.start && this.elapsed() < mark.end);
    if (i < 0) return '';
    return this.current()?.label === 'Straight key: K' ? 'straight' : i === 1 ? 'dit' : 'dah';
  });
  private frame = 0;
  private readonly live = inject(SettingsService);
  readonly listening = computed(() => cwDecoderOn(this.live.settings()) || this.live.settings().micBiasInputEnabled);
  private context?: AudioContext;

  /** The mystery button: a new random letter every time; after a set of five it starts a new set. */
  async playMystery(): Promise<void> {
    if (this.setDone()) this.rounds.set([]);
    const letter: 'K' | 'M' = Math.random() < 0.5 ? 'K' : 'M';
    this.mystery.set(letter);
    this.markPressed('Mystery');
    await this.play({ label: 'Mystery letter', letters: [letter] });
  }

  /** The answer to the mystery letter, scored in the set of five */
  guess(letter: string): void {
    if (!this.canGuess()) return;
    this.answer.set(letter);
    this.canGuess.set(false);
    this.rounds.update(rounds => [...rounds, letter === this.mystery()]);
  }

  private markPressed(label: string): void {
    if (!this.pressed().has(label)) this.pressed.update(set => new Set(set).add(label));
  }

  /** The Reveal button of the first slide */
  reveal(): void {
    this.revealed.set(true);
    this.markPressed('Reveal');
  }

  // ---- Tapping the key and the paddles (Two ways to send one letter) ----

  /** Which tool is being tapped now ('' = none), drawn pressed */
  readonly held = signal<'' | 'straight' | 'dit' | 'dah' | 'both'>('');
  private tapContext?: AudioContext;
  private tapGain?: GainNode;
  private tapTimer = 0;

  private async tapTone(on: boolean): Promise<void> {
    if (this.listening()) return;
    if (!this.tapContext) {
      const context = new AudioContext();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.frequency.value = 650;
      gain.gain.value = 0;
      osc.connect(gain).connect(context.destination);
      osc.start();
      this.tapContext = context;
      this.tapGain = gain;
    }
    if (this.tapContext.state !== 'running') await this.tapContext.resume();
    const now = this.tapContext.currentTime;
    this.tapGain!.gain.cancelScheduledValues(now);
    this.tapGain!.gain.setTargetAtTime(on ? 1 : 0, now, .004);
  }

  /** Straight key: the tone lasts as long as the key is held */
  pressKey(event: Event): void {
    event.preventDefault();
    if (this.held() === 'straight') return;
    this.held.set('straight');
    void this.tapTone(true);
  }

  releaseKey(): void {
    if (this.held() !== 'straight') return;
    this.held.set('');
    void this.tapTone(false);
  }

  private readonly paddlesDown = new Set<'dit' | 'dah'>();
  /** A paddle pressed during an element is remembered until its element is sent, like the real keyer's memory */
  private readonly paddleMemory = new Set<'dit' | 'dah'>();
  private lastElement: 'dit' | 'dah' | null = null;
  private keying = false;
  private gone = false;

  /**
   * Paddle: an Iambic B electronic keyer (the shared `pickPaddleElement()` rule): holding a paddle repeats its element,
   * timed for you (a dah is three dits, a dit of silence follows each element), squeezing both alternates dits and
   * dahs and letting go of a squeeze adds one more opposite element. The picture follows the paddles, not the sound.
   */
  tapPaddle(element: 'dit' | 'dah', event: Event): void {
    event.preventDefault();
    if (this.paddlesDown.has(element)) return;
    this.paddlesDown.add(element);
    this.paddleMemory.add(element);
    this.showPaddles();
    if (!this.keying) void this.keyPaddles();
  }

  releasePaddle(element: 'dit' | 'dah'): void {
    if (!this.paddlesDown.delete(element)) return;
    this.showPaddles();
  }

  /** Draw the paddles that are held (both = the squeezed picture) */
  private showPaddles(): void {
    if (this.held() === 'straight') return;
    const dit = this.paddlesDown.has('dit');
    const dah = this.paddlesDown.has('dah');
    this.held.set(dit && dah ? 'both' : dit ? 'dit' : dah ? 'dah' : '');
  }

  private pause(ms: number): Promise<void> {
    return new Promise(resolve => { this.tapTimer = window.setTimeout(resolve, ms); });
  }

  private async keyPaddles(): Promise<void> {
    this.keying = true;
    const dit = timingsFromWpm(18).dit;
    // Each element and gap is aimed at a planned time (see paddle-timing.ts), so delays do not slow the demo down
    let plannedAt: number | null = null;
    try {
      while (!this.gone) {
        const hasDit = this.paddlesDown.has('dit') || this.paddleMemory.has('dit');
        const hasDah = this.paddlesDown.has('dah') || this.paddleMemory.has('dah');
        // Like the real keyers: nothing closed or remembered ends the character before the rule is asked
        if (!hasDit && !hasDah) break;
        const element = pickPaddleElement('iambic-b', { hasDit, hasDah, lastElement: this.lastElement });
        if (!element) break;
        this.paddleMemory.delete(element);
        this.lastElement = element;
        await this.tapTone(true);
        // After the tone is on: the very first one may have to wait for the audio context to resume
        const startAt = plannedElementStart(plannedAt, performance.now(), dit);
        const keyUpAt = startAt + (element === 'dit' ? dit : dit * 3);
        plannedAt = keyUpAt + dit;
        await this.pause(msUntil(keyUpAt));
        await this.tapTone(false);
        await this.pause(msUntil(plannedAt));
      }
    } finally {
      this.paddleMemory.clear();
      this.lastElement = null;
      this.keying = false;
      this.showPaddles();
    }
  }

  /** Space or Enter works the key like a press */
  keyKeydown(event: KeyboardEvent): void {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) this.pressKey(event);
  }
  keyKeyup(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Enter') this.releaseKey();
  }

  /** Play exactly the marks drawn in the diagram, on the system output after a click. */
  async play(sample: Sample): Promise<void> {
    this.stop();
    if (this.listening() || !sample.letters.length) return;
    this.canGuess.set(false);
    this.answer.set('');
    this.current.set(sample);
    this.error.set('');
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      this.context = context;
      await context.resume();
      if (this.context !== context) return;
      const osc = context.createOscillator();
      const gain = context.createGain();
      const origin = context.currentTime + 0.015;
      osc.frequency.value = 650;
      osc.connect(gain).connect(context.destination);
      gain.gain.value = 0;
      for (const mark of this.trace()) {
        const start = origin + mark.start / 1000;
        const end = origin + mark.end / 1000;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(1, start + .004);
        gain.gain.setValueAtTime(1, end - .004);
        gain.gain.linearRampToValueAtTime(0, end);
      }
      osc.onended = () => { if (this.context === context) this.stop(); };
      osc.start(origin);
      const lastMarkEnd = origin + this.duration() / 1000;
      // Let the faded last mark reach the speaker before onended closes the output.
      const silentTail = .1 + (context.baseLatency ?? 0) + (context.outputLatency ?? 0);
      osc.stop(lastMarkEnd + silentTail);
      this.playing.set(true);
      this.markPressed(sample.label);
      this.canGuess.set(sample.label === 'Mystery letter');
      const clock = context;
      const follow = () => {
        const time = clock.currentTime;
        this.elapsed.set(Math.min(this.duration(), Math.max(0, (time - origin) * 1000)));
        if (time < lastMarkEnd) this.frame = requestAnimationFrame(follow);
      };
      follow();
    } catch (err) {
      if (this.context !== context) return;
      this.stop();
      this.error.set(`The speaker example could not play: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /** Disconnect even a pending resume when the user leaves this slide. */
  stop(): void {
    cancelAnimationFrame(this.frame);
    this.elapsed.set(0);
    const ctx = this.context;
    this.context = undefined;
    this.playing.set(false);
    if (ctx && ctx.state !== 'closed') void ctx.close();
  }

  ngOnDestroy(): void {
    this.gone = true;
    this.paddlesDown.clear();
    this.stop();
    window.clearTimeout(this.tapTimer);
    const ctx = this.tapContext;
    this.tapContext = undefined;
    if (ctx && ctx.state !== 'closed') void ctx.close();
  }
}
