/**
 * Morse Code Studio
 */

import { kochRoundsHint } from '../../settings-items/practice/practice-ui.utils';
import { ConditionContext, StepQuestion, WizardFlow } from '../engine/flow-types';
import type { AppSettings } from '../../../services/settings.service';

/** Learn's first round is short, 3 groups of 4 (12 characters): a first reward within seconds. Never grows by itself. */
const LEARN_GROUP_SIZE = 4;
const LEARN_GROUP_COUNT = 3;

/** A listening tour: all the interactions are examples, not settings. */
export const DISCOVER_FLOW: WizardFlow = {
  id: 'discover', goal: 'discover', title: 'Discover Morse code', noPresetStart: true,
  steps: [
    { id: 'mystery', title: 'You may know this one', intro: 'Listen to the whole rhythm, or follow the marks with your finger. Where have you heard it before?' },
    { id: 'silence', title: 'The silence carries meaning', intro: 'Every letter is a pattern of sound and silence. A short sound is a dit; a dah lasts three times as long. A letter can be a single dit, a single dah, or any mix of the two. Listen to A, then to E and T. What changed?' },
    { id: 'history', title: 'A message outruns a messenger', intro: 'Imagine news arriving before the train that carried it. A few pulses on a wire helped make that possible.' },
    { id: 'carrier', title: 'What actually crosses the air?', intro: 'On a CW (continuous wave) radio, holding the key sends a steady electromagnetic wave. Let go and it stops. The receiver decodes those bursts audible as a tone.' },
    { id: 'hands', title: 'Two ways to send one letter', intro: 'Say “dah-di-dah.” That is K. A straight key and a paddle work differently.' },
    { id: 'name', title: 'Type your name, hear it', intro: 'Your own name in Morse, played through this device’s speaker only. Nothing is sent anywhere.' },
    { id: 'calling', title: 'Someone is calling', intro: 'Imagine turning a radio dial and hearing CQ. An operator is asking, “Is anyone listening?” Learn to copy and you can understand the reply, too.' },
  ],
};

function choice(id: string, label: string, values: number[], initial: number): StepQuestion {
  return { id, label, kind: 'select', default: String(initial),
    options: values.map(value => ({ value: String(value), label: String(value) })) };
}

/** The exact settings proposed on the course review; the saved Koch lesson is never reset. */
export function courseSettings(s: AppSettings, a: Readonly<Record<string, unknown>>): Partial<AppSettings> {
  return {
    practiceEnabled: true, encoderMode: 'practice', practiceContentMode: 'koch', practicePipeline: 'local',
    encoderWpm: Number(a['speed']), farnsworthEnabled: true, farnsworthWordsworth: false,
    farnsworthInputMode: 'wpm', farnsworthEffectiveWpm: Number(a['pace']),
    farnsworthAppliesTo: s.farnsworthAppliesTo === 'both' ? 'both' : s.practiceSource,
    practiceCharGroupSize: Number(a['size']), practiceGroupCount: Number(a['count']),
    practiceRounds: Number(a['rounds']), startCountdownEnabled: a['countdown'] === true,
  };
}

const keys = ['practiceEnabled', 'encoderMode', 'practiceContentMode', 'practicePipeline', 'encoderWpm',
  'farnsworthEnabled', 'farnsworthWordsworth', 'farnsworthInputMode', 'farnsworthEffectiveWpm',
  'farnsworthAppliesTo', 'practiceCharGroupSize', 'practiceGroupCount', 'practiceRounds', 'startCountdownEnabled'] as const;

/** A first Koch session, configured in the draft and entered only by invitation. */
export const LEARN_FLOW: WizardFlow = {
  id: 'learn', goal: 'learn', title: 'Learn Morse code', noPresetStart: true,
  forced: keys.map(key => ({ key, value: ({ settings, answers }: ConditionContext) => courseSettings(settings, answers)[key], label: key })),
  summary: ({ settings, answers }) => {
    const s = { ...settings, ...courseSettings(settings, answers) };
    return [`Koch lesson ${s.practiceKochLesson} · Copy Practice · This device only.`,
      `${s.encoderWpm} WPM characters, ${s.farnsworthEffectiveWpm} WPM overall with Farnsworth spacing.`,
      `${s.practiceGroupCount} groups of ${s.practiceCharGroupSize}. ${kochRoundsHint(s)}`,
      `Start Countdown: ${s.startCountdownEnabled ? `${s.startCountdownSeconds} seconds` : 'off'}.`];
  },
  steps: [
    { id: 'listen', title: 'Two sounds are enough to begin', intro: 'To copy is to understand what someone else sends. When you send, you already know the next letter. Start by listening to a voice you don’t control. No key or radio needed.' },
    { id: 'koch', title: 'Learn a sound, not a spelling', intro: 'Lesson 1 mixes K and M. In lesson 2, U joins them. Each later lesson adds one character and keeps familiar ones in play, with extra turns for the newcomer.' },
    { id: 'pace', title: 'A gentle start, ready for you', intro: 'The recommended setup: brisk letters with extra silence between them, in short rounds. Listen to the difference, or press Adjust to change the speeds and the round size.', adjust: true,
      questions: [choice('speed', 'Character speed (WPM)', [15, 16, 17, 18, 19, 20], 18),
        choice('pace', 'Overall speed (WPM)', [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 10),
        choice('size', 'Characters per group', [1, 2, 3, 4, 5], LEARN_GROUP_SIZE),
        choice('count', 'Groups per round', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], LEARN_GROUP_COUNT),
        choice('rounds', 'Rounds per session', [1, 2, 3, 4, 5], 1)], helpSection: 's10-4' },
    { id: 'controls', title: 'Your first round, one press at a time', intro: 'Turn on audio when you’re ready. Use Start or Enter. The first visit to a lesson plays its new sounds first; press again for practice. A multi-round session also gives you a briefing.',
      questions: [{ id: 'countdown', kind: 'boolean', label: 'Give me a countdown before a round', default: false,
        defaultFrom: s => s.startCountdownEnabled }], helpSection: 's10-1' },
    { id: 'progress', title: 'A score is a signpost, not a deadline', intro: 'Above 90% on a round (or the session average), the green Go to lesson button offers the next lesson. Only press it when ready. Enter continues at this level with fresh groups instead.' },
  ],
};
