/**
 * Morse Code Studio
 */

import type { PracticeContentMode } from '../components/settings-items/practice/practice-item.model';
import { clampKochLesson, kochNewChars } from '../data/koch-lessons';
import { cameraDecoderOn, cwDecoderOn } from './cw-decoder-state';
import type { AppSettings } from './settings.service';

/** The three lines a car display, headset or lock screen shows for the app. */
export interface MediaText {
  title: string;
  album: string;
  artist: string;
}

const ARTIST = 'Morse Code Studio';

/** Only known extensions are removed, so a name such as "Vol. 2" stays whole. */
const KNOWN_EXTENSION = /\.(epub|txt|text|md|markdown|html?|xhtml|mp3|m4a|aac|mp4|ogg|oga|opus|weba|webm|wav|flac|aiff?)$/i;

function displayName(name: string, fallback: string): string {
  return name.replace(KNOWN_EXTENSION, '').trim() || fallback;
}

function charactersTitle(letters: boolean, numbers: boolean, punctuation: boolean): string {
  const kinds = [letters && 'Letters', numbers && 'Numbers', punctuation && 'Punctuation'].filter(Boolean);
  if (kinds.length === 1) return `Random ${kinds[0]}`;
  return kinds.length === 2 ? kinds.join(' & ') : 'Random Characters';
}

function contentTitle(mode: PracticeContentMode, characters: string, lesson: number, bookName: string): string {
  switch (mode) {
    case 'words': return 'Random Words';
    case 'callsigns': return 'Random Callsigns';
    case 'koch': return `Koch Lesson ${clampKochLesson(lesson)}: ${kochNewChars(lesson).join(', ')}`;
    case 'ebook': return displayName(bookName, 'E-book');
    default: return characters;
  }
}

/**
 * What the app is doing, as song title, album and artist. A running decoder comes before `encoderMode`,
 * which stays Send on Enter or Live underneath it. `recording` is null when no audio file is loaded.
 */
export function mediaTextFor(s: AppSettings, bookName: string, recording: string | null): MediaText {
  const text = (title: string, album: string): MediaText => ({ title, album, artist: ARTIST });
  if (recording !== null) return text(displayName(recording, 'Audio File'), 'Audio Decoder');
  if (cameraDecoderOn(s)) return text('Live Camera', 'Video Decoder');
  if (cwDecoderOn(s)) return text('Live Audio', 'Audio Decoder');
  switch (s.encoderMode) {
    case 'practice':
      return text(contentTitle(
        s.practiceContentMode,
        charactersTitle(s.practiceIncludeLetters, s.practiceIncludeNumbers, s.practiceIncludePunctuation),
        s.practiceKochLesson, bookName), 'Copy Practice');
    case 'send-practice':
      return text(contentTitle(
        s.sendPracticeContentMode,
        charactersTitle(s.sendPracticeIncludeLetters, s.sendPracticeIncludeNumbers, s.sendPracticeIncludePunctuation),
        s.sendPracticeKochLesson, bookName), 'Send Practice');
    case 'live': return text('Live', 'Key or Type');
    default: return text('Send on Enter', 'Key or Type');
  }
}
