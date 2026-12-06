/**
 * Morse Code Studio
 */

import { Component, OnDestroy, computed, inject, input, signal } from '@angular/core';
import { MORSE_TABLE, adjustGapTimings, timingsFromWpm } from '../../../morse-table';
import { AppSettings, SettingsService } from '../../../services/settings.service';
import { cwDecoderOn } from '../../../services/cw-decoder-state';
import { kochRoundsHint } from '../../settings-items/practice/practice-ui.utils';

interface Sample {
  label: string;
  letters: string[];
  spaced?: boolean;
}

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
  readonly roundHint = computed(() => kochRoundsHint(this.settings()));
  readonly samples = computed(() => SAMPLES[this.page()] ?? []);
  readonly current = signal<Sample | null>(null);
  readonly revealed = signal(false);
  readonly mystery = Math.random() < 0.5 ? 'K' : 'M';
  readonly answer = signal('');
  readonly canGuess = signal(false);
  readonly playing = signal(false);
  readonly error = signal('');
  readonly trace = computed(() => {
    const sample = this.current() ?? this.samples()[0];
    if (!sample) return [];
    const s = this.settings();
    const speed = this.page() === 'pace' ? s.encoderWpm : this.page() === 'mystery' ? 15 : 18;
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

  /** Play exactly the marks drawn in the diagram, on the system output after a click. */
  async play(sample: Sample): Promise<void> {
    this.stop();
    if (this.listening()) return;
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
        gain.gain.linearRampToValueAtTime(0.09, start + .004);
        gain.gain.setValueAtTime(.09, end - .004);
        gain.gain.linearRampToValueAtTime(0, end);
      }
      osc.onended = () => { if (this.context === context) this.stop(); };
      osc.start(origin);
      const lastMarkEnd = origin + this.duration() / 1000;
      // Let the faded last mark reach the speaker before onended closes the output.
      const silentTail = .1 + (context.baseLatency ?? 0) + (context.outputLatency ?? 0);
      osc.stop(lastMarkEnd + silentTail);
      this.playing.set(true);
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

  ngOnDestroy(): void { this.stop(); }
}
