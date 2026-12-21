/** Single source of truth for the application version displayed in the UI. */
export const APP_VERSION = '2.36.0';

/** Release date of APP_VERSION (YYYY-MM-DD, as in CHANGELOG.md); shown in the "What's new" list. Update it on every version bump. */
export const APP_RELEASE_DATE = '2026-12-21';

/**
 * A very short note (a phrase or one brief sentence; up to three short sentences when several very important changes ship together) about the main user-visible changes in APP_VERSION, shown once
 * after an update in "What's new in vX.X.X" and again from Settings → Other → Updates.
 * Rewrite it on every version bump (the owner confirms or edits it).
 */
export const WHATS_NEW = 'Send practice can now show an emoji when you key past a trigger word. Can be used in combination with Ebook custom text content so users get a reward for succeeding the send practice.';

/** One entry of the "What's new" list: a version, its date and a short plain-language note about what a user can notice. */
export interface VersionNote {
  version: string;
  /** Release date, YYYY-MM-DD (the date in CHANGELOG.md) */
  date: string;
  text: string;
}

/** The most entries the list holds, the installed version included */
export const VERSION_HISTORY_MAX = 20;

/**
 * Older versions with a change worth telling, newest first (at most `VERSION_HISTORY_MAX - 1`).
 * Only what a user notices: new or changed features, never fixes, tuning or technical work, and
 * versions with nothing like that are left out. On a version bump the previous version's note
 * (a little longer than `WHATS_NEW`, if it was important enough) goes to the top of this list and
 * the oldest entry drops off the end. Keep each text to about 150 characters (the average length of the list; 160 at most). The owner approves every entry; draft them from CHANGELOG.md.
 */
const EARLIER_VERSION_NOTES: VersionNote[] = [
  { version: '2.35.0', date: '2026-12-14', text: 'Vintage look now has an aged-paper picture behind the text, with a round button in the full-screen menu\'s Styling block to switch it off.' },
  { version: '2.34.0', date: '2026-12-13', text: 'Keyboard Shortcuts in Settings → Other map key combinations to switching screens, text size, speeds, replay and more. A lamp in Discover shows light carrying Morse.' },
  { version: '2.33.0', date: '2026-12-07', text: 'Sound now starts by itself when you type or key, new visitors get a tour into Discover and Learn, and Koch lessons are kept between visits.' },
  { version: '2.32.0', date: '2026-12-06', text: 'Two new Setup Wizard lessons: Discover Morse code, a short listening tour, and Learn Morse code, which sets up Koch practice by ear.' },
  { version: '2.31.0', date: '2026-12-06', text: 'The redesigned main screen brings typing and keying together in Key or Type mode. The sound and camera decoders are now called Audio Decoder and Video Decoder.' },
  { version: '2.30.0', date: '2026-12-05', text: 'Media Controls: choose what Play/Pause, Next, Previous and Stop on a headset or keyboard do, including replaying a word or line or clearing the session.' },
  { version: '2.29.0', date: '2026-12-03', text: 'Camera Decoder reads Morse from a blinking light, Flashlight Output flashes the rear flashlight or the screen, and a new Communicate using light guide.' },
  { version: '2.28.0', date: '2026-12-02', text: 'A Start Countdown in Settings → Practice counts down on screen before Send on Enter or a practice starts, optionally also after a pause or before a replay.' },
  { version: '2.27.0', date: '2026-11-29', text: 'Mic Bias Input turns a phone or USB headset button into a straight key, and a Media Play/Pause switch starts and pauses sending with a headset button.' },
  { version: '2.26.0', date: '2026-11-24', text: 'The text area uses the whole screen and shrinks above the on-screen keyboard. Choosing Send practice offers to turn the touch keyer on.' },
  { version: '2.25.0', date: '2026-11-23', text: 'A Practice tab in Settings now holds Copy Practice, Farnsworth, Send Practice and Text Blurring. <SK> asks before it clears the screen.' },
  { version: '2.24.0', date: '2026-11-22', text: 'Vintage Look in full screen: dark ink on cream paper in the new Special Elite typewriter font, with nothing else on screen. <SK> can now clear the screen.' },
  { version: '2.23.0', date: '2026-11-21', text: 'CW Decoder is a choice in the Mode list, with a Send on Enter / Live switch beside the input box, and the CW scope now sits above the text.' },
  { version: '2.22.0', date: '2026-11-21', text: 'Replay in Send on Enter and Live, unsent text shown in the input box as it plays, a sidetone frequency slider, and a new line when the CW decoder locks.' },
  { version: '2.21.0', date: '2026-11-18', text: 'The main-screen touch keyer can be paddles, with a button to switch between them and the straight key. New key picture; the decoder recovers after a long press.' },
  { version: '2.20.0', date: '2026-11-16', text: 'Type along with an e-book, blurred if you like. The Replay button asks what to repeat, and your place in a book is kept to the exact character.' },
  { version: '2.19.0', date: '2026-11-15', text: 'Load an audio recording of Morse and decode it with the CW tone detector while you listen, with a player bar on the main screen and in full screen.' },
  { version: '2.18.0', date: '2026-11-15', text: 'A Save button keeps all the text on screen, not just the newest 5000 characters, in a file you choose. It is not offered in the practice modes.' },
  { version: '2.17.0', date: '2026-11-14', text: 'Custom text for e-book practice, and an Assist bar that shows the next characters of the book while you key it in Send practice.' },
];

/** The "What's new" list, newest first: the installed version (always, whatever its weight) and then the earlier notes. */
export const VERSION_HISTORY: VersionNote[] = [
  { version: APP_VERSION, date: APP_RELEASE_DATE, text: WHATS_NEW },
  ...EARLIER_VERSION_NOTES,
].slice(0, VERSION_HISTORY_MAX);
