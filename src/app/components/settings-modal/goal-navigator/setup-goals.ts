/**
 * Morse Code Studio
 */

/** Settings tab that hosts a goal's target card. */
export type GoalTab = 'inputs' | 'outputs' | 'practice' | 'other';

/** Goals that also have a guided setup wizard. */
export type WizardGoalId = 'discover' | 'learn' | 'send' | 'send-practice' | 'type' | 'practice' | 'relay' | 'hardware' | 'decode' | 'teach' | 'light';

/** Where a goal lands: an existing settings card, with the guidance shown while it is open. */
export interface GoalLanding {
  /** Tab that hosts the card */
  tab: GoalTab;
  /** DOM id of the existing card (`settings-card-<name>-card`) */
  cardId?: string;
}

/** Target of a navigation request emitted to the settings modal. */
export interface GoalTarget {
  tab: GoalTab;
  cardId?: string;
}

export type GoalIcon = 'morseLens' | 'kochBook' | 'keyboard' | 'key' | 'keyCheck' | 'headphones' | 'globe' | 'radio' | 'waveform' | 'graduationCap' | 'bulb';

/** One entry of the shared goal list used by the navigator and the setup wizard. */
export interface SetupGoal {
  /** Plain-language label, reused verbatim by the wizard */
  label: string;
  /** Key into `LANDINGS` */
  landing: string;
  /** Icon id drawn by the navigator */
  icon: GoalIcon;
  /** Present when a guided wizard exists for this goal */
  wizard?: WizardGoalId;
}

export const LANDINGS: Record<string, GoalLanding> = {
  'keyboard-keyer': {
    tab: 'inputs', cardId: 'settings-card-keyboard-keyer-card',
  },
  'mouse-keyer': {
    tab: 'inputs', cardId: 'settings-card-mouse-keyer-card',
  },
  'touch-keyer': {
    tab: 'inputs', cardId: 'settings-card-touch-keyer-card',
  },
  'encoder': {
    tab: 'inputs', cardId: 'settings-card-encoder-card',
  },
  'practice': {
    tab: 'practice', cardId: 'settings-card-practice-card',
  },
  'send-practice': {
    tab: 'practice', cardId: 'settings-card-send-practice-card',
  },
  'serial-input': {
    tab: 'inputs', cardId: 'settings-card-serial-input-card',
  },
  'rtdb-input': {
    tab: 'inputs', cardId: 'settings-card-rtdb-input-card',
  },
  'rtdb-output': {
    tab: 'outputs', cardId: 'settings-card-rtdb-output-card',
  },
  'midi-output': {
    tab: 'outputs', cardId: 'settings-card-midi-output-card',
  },
  'serial-output': {
    tab: 'outputs', cardId: 'settings-card-serial-output-card',
  },
  'winkeyer-output': {
    tab: 'outputs', cardId: 'settings-card-winkeyer-card',
  },
  'cw-detector': {
    tab: 'inputs', cardId: 'settings-card-cw-detector-card',
  },
  'camera-input': {
    tab: 'inputs', cardId: 'settings-card-camera-input-card',
  },
  'prosign-actions': {
    tab: 'other', cardId: 'settings-card-prosign-actions-card',
  },
  'teach': {
    tab: 'inputs',
  },
};

export const MAIN_GOALS: SetupGoal[] = [
  { label: 'Discover Morse code', landing: 'practice', icon: 'morseLens', wizard: 'discover' },
  { label: 'Learn Morse code', landing: 'practice', icon: 'kochBook', wizard: 'learn' },
  { label: 'Type and hear Morse', landing: 'encoder', icon: 'keyboard', wizard: 'type' },
  { label: 'Key and see the text', landing: 'keyboard-keyer', icon: 'key', wizard: 'send' },
  { label: 'Practice sending Morse', landing: 'send-practice', icon: 'keyCheck', wizard: 'send-practice' },
  { label: 'Practice receiving Morse', landing: 'practice', icon: 'headphones', wizard: 'practice' },
  { label: 'Teach or demonstrate Morse', landing: 'teach', icon: 'graduationCap', wizard: 'teach' },
];

export const MORE_GOALS: SetupGoal[] = [
  { label: 'Talk over the internet', landing: 'rtdb-input', icon: 'globe', wizard: 'relay' },
  { label: 'Connect output hardware', landing: 'midi-output', icon: 'radio', wizard: 'hardware' },
  { label: 'Decode Morse from sound', landing: 'cw-detector', icon: 'waveform', wizard: 'decode' },
  { label: 'Communicate using light', landing: 'camera-input', icon: 'bulb', wizard: 'light' },
];

/** Convert a shared landing into a target for the settings modal. */
export function goalTargetForLanding(id: string): GoalTarget {
  const landing = LANDINGS[id];
  if (!landing) throw new Error(`Unknown settings landing: ${id}`);
  return landing.cardId ? { tab: landing.tab, cardId: landing.cardId } : { tab: landing.tab };
}
