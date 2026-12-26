/**
 * Morse Code Studio
 */

import {
  Component, HostListener, Input, OnInit, OnDestroy, OnChanges, SimpleChanges,
  AfterViewChecked, ElementRef, EventEmitter, Output, ViewChild, computed, effect
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AppSettings, SettingsService } from '../../../services/settings.service';
import { cwDecoderOn } from '../../../services/cw-decoder-state';
import { MorseDecoderService } from '../../../services/morse-decoder.service';
import { MorseEncoderService, PlayingPattern } from '../../../services/morse-encoder.service';
import { DisplayBufferService, DisplayLine } from '../../../services/display-buffer.service';
import { ReplayRequest, replayMarkInLines, replaySourceOf } from '../../../services/replay-mark';
import { ReplayUnit, replayChoiceLabel, replayChoices, replayHasOutput, replayWordLabel } from '../../../services/replay-units';
import { KeyerService } from '../../../services/keyer.service';
import { MouseKeyerService } from '../../../services/mouse-keyer.service';
import { PracticeService } from '../../../services/practice.service';
import { ClearService } from '../../../services/clear.service';
import { EbookService } from '../../../services/ebook.service';
import { EbookReaderComponent } from '../../ebook-reader/ebook-reader.component';
import { ebookReaderColors } from '../../ebook-reader/ebook-colors';
import { SendPracticeService } from '../../../services/send-practice.service';
import { KochHelpService } from '../../../services/koch-help.service';
import { StartCountdownService } from '../../../services/start-countdown.service';
import { AudioGateService } from '../../../services/audio-gate.service';
import { isTouchDevice } from '../../../services/settings-common';
import { TYPING_CAPTION, TypingCaption } from '../../../services/typing-mode-caption';
import { TranscriptSaveService } from '../../../services/transcript-save.service';
import { AudioFileService } from '../../../services/audio-file.service';
import { AudioFilePlayerComponent } from '../../audio-file-player/audio-file-player.component';
import { KochHelpOverlayComponent } from '../../koch-help-overlay/koch-help-overlay.component';
import { formatText, formatLine, endsWithShowEmoji, groupWords } from '../fullscreen-format.utils';
import { FsLensViewComponent } from '../fs-lens-view/fs-lens-view.component';
import { PracticeNextLessonComponent } from '../../practice-next-lesson/practice-next-lesson.component';
import { PracticeCompareComponent } from '../../practice-compare/practice-compare.component';
import { MorsePatternComponent } from '../../morse-pattern/morse-pattern.component';
import { FireworksComponent } from '../../fireworks/fireworks.component';
import * as practiceUi from '../../settings-items/practice/practice-ui.utils';
import * as sendPracticeUi from '../../settings-items/send-practice/send-practice-ui.utils';

/**
 * Fullscreen conversation view component.
 *
 * Renders the decoded conversation log in a scrollable area with auto-scroll,
 * blinking pattern cursors for active RX/TX decoding, and an optional touch
 * keyer overlay for straight key or paddle input on mobile devices.
 *
 * Key mode attaches the mouse keyer to the conversation area. Type mode uses
 * an off-screen native input for physical and mobile keyboard capture while
 * rendering text inline, with mouse keying detached.
 *
 * Text formatting (prosign patterns, emoji replacements, RTDB name prefixes)
 * is handled by shared utility functions from fullscreen-format.utils.
 */
@Component({
  selector: 'app-fs-conversation-view',
  standalone: true,
  imports: [FsLensViewComponent, EbookReaderComponent, PracticeNextLessonComponent, PracticeCompareComponent, FireworksComponent, MorsePatternComponent, KochHelpOverlayComponent, AudioFilePlayerComponent],
  templateUrl: './fs-conversation-view.component.html',
  styleUrls: ['./fs-conversation-view.component.css'],
})
export class FsConversationViewComponent implements OnInit, OnDestroy, OnChanges, AfterViewChecked {
  /** Shared labels for the compact Practice guide. */
  readonly practiceUi = practiceUi;
  readonly sendPracticeUi = sendPracticeUi;

  /**
   * Whether the on-screen keyboard is likely open.
   * Used to adjust auto-scroll behaviour (instant vs smooth) and
   * force-scroll to bottom so content remains visible.
   */
  @Input() viewportKeyboardOpen = false;
  /** Temporary fullscreen input choice; it is not stored in settings. */
  @Input() inputMode: 'key' | 'type' = 'key';
  /** Lens mode: show only the latest character and its symbols (temporary, not saved). */
  @Input() lensMode = false;
  /** Requests a temporary input choice change from the modal shell. */
  @Output() inputModeChange = new EventEmitter<'key' | 'type'>();
  /** Asks the app to replay a line through the encoder, after its external-send confirmation. */
  @Output() replayRequested = new EventEmitter<ReplayRequest>();
  /** The Book button was pressed: the app opens the Book dialog (page, jump, start over). */
  @Output() bookRequested = new EventEmitter<void>();

  @ViewChild('conversationArea') conversationAreaRef?: ElementRef<HTMLDivElement>;
  @ViewChild('kochOverlay', { read: ElementRef }) kochOverlayRef?: ElementRef<HTMLElement>;
  @ViewChild('typeInput') typeInputRef?: ElementRef<HTMLInputElement>;

  /** Last known scrollHeight — used to detect content changes for auto-scroll */
  private lastScrollHeight = 0;
  private needsScroll = false;
  private needsTypeInputFocus = false;
  private wasCelebrating = false;
  private mouseAttached = false;
  private readonly keyboardHeldButtons = new Set<'straight' | 'left' | 'right'>();

  /** Whether text is currently being revealed (button held) */
  revealing = false;

  /** The e-book's reader takes the conversation's place while Copy or Send practice has the book as its content. */
  get ebookView(): boolean {
    return this.ebook.active();
  }

  /** Current-character and highlight colours of the reader, readable on the chosen background (played text uses the TX colour, unplayed the RX colour). */
  get ebookColors() {
    return ebookReaderColors(this.settings.modalDisplay().rxBackground);
  }

  /** Fetch the book's web address again and go on at the same place; Copy practice is paused first. */
  reloadBook(): void {
    if (this.practice.state() === 'playing') this.practice.pause();
    void this.ebook.reload();
  }

  /** Whether the encoder is in practice mode. */
  get isPractice(): boolean {
    return this.settings.settings().encoderMode === 'practice';
  }

  /** Practice briefing, feedback and typed text are shown only in Type mode so Key mode shows keyed characters. */
  get practiceView(): boolean {
    return this.isPractice && this.inputMode === 'type';
  }

  /** Type-along practice shows the challenge with what was typed under each character (a book has its own reader). */
  get practiceCompare(): boolean {
    return this.practiceView && this.practice.feedbackMode() === 'typealong' && !this.ebookView;
  }

  /** Copy practice that is only listened to (or blurred) needs no typing: the field keeps focus for Enter, but no on-screen keyboard comes up. */
  get noVirtualKeyboard(): boolean {
    return this.isPractice && this.practice.feedbackMode() !== 'typealong';
  }

  /** Colour of the practice challenge: the practice colour, else the RX or TX colour of its direction. */
  get practiceColor(): string {
    const s = this.settings.settings();
    const d = this.settings.modalDisplay();
    return s.practiceColor || (s.practiceSource === 'rx' ? d.rxForeground : d.txForeground);
  }

  /** Send practice shows its prompt and keyed text in Key mode only (Type mode ends it). */
  get sendPracticeView(): boolean {
    return this.settings.settings().encoderMode === 'send-practice' && this.inputMode === 'key';
  }

  /** A Koch pass is on screen: a short fireworks show over the conversation (the full course ending uses `celebrating`) */
  get passCelebrating(): boolean {
    return this.practiceView && this.practice.passCelebration() && !this.celebrating;
  }

  private wasResultShown = false;

  /** The Koch course is finished on screen: fireworks play, the text changes colour and the on-screen keyboard stays closed */
  get celebrating(): boolean {
    return (this.practiceView && this.practice.kochFinished())
      || (this.sendPracticeView && this.sendPractice.kochFinished());
  }

  /** The newest text on screen is an emoji replacement that starts a light show; the next character ends it */
  get showEmojiActive(): boolean {
    if (this.lensView || this.practiceView || this.sendPracticeView) return false;
    const lines = this.conversationLines;
    return lines.length > 0 && endsWithShowEmoji(lines[lines.length - 1].text, this.textSettings());
  }

  /** Send practice: the prompt cursor has reached a trigger that starts a light show (only the cursor counts, not what was keyed) */
  get sendKeyedShowEmoji(): boolean {
    return this.sendPracticeView && this.sendPractice.keyedShowEmoji();
  }

  /** Lens replaces the conversation, except while Copy or Send Practice uses it for its own text. */
  get lensView(): boolean {
    return this.lensMode && !this.practiceView && !this.sendPracticeView;
  }

  /** Side space kept clear of the floating transmit and reveal buttons (otherwise 10% each side). */
  get lensSideInset(): string {
    return this.inputMode === 'type' || this.blurMode ? 'max(10%, 64px)' : '10%';
  }

  /** What was keyed in Send practice, grouped into whole words (see `groupWords`) */
  readonly sendKeyedWords = computed(() => groupWords(this.sendPractice.keyedMarks(), mark => mark.char === ' '));

  /** The Send practice result, grouped into whole words */
  readonly sendResultWords = computed(() => groupWords(this.sendPractice.feedback(), fb => fb.ref === ' '));

  /** Bottom space kept clear of the touch keyer buttons. */
  get lensBottomInset(): string {
    return this.inputMode === 'key' && this.settings.settings().touchKeyerEnabled ? 'calc(var(--fs-keys-h, 96px) + 4px)' : '0px';
  }

  /**
   * Dots and dashes of the typed or received character being played, shown with its tones like keyed symbols.
   * A blurred direction hides them (they would give the text away) until the text is revealed.
   */
  get playingPatterns(): PlayingPattern[] {
    const blur = this.blurMode;
    return [this.encoder.typedPattern(), this.encoder.receivedPattern()]
      .filter((p): p is PlayingPattern => !!p && !!p.pattern
        && (this.revealing || !blur || (blur !== 'both' && blur !== p.source)));
  }

  /** Pending encoder characters shown inline with the conversation. */
  readonly encoderPendingChars = computed(() => {
    const buffer = this.encoder.buffer();
    const mode = this.settings.settings().encoderMode;
    if (mode === 'practice') return [];
    const pending = buffer.slice(this.encoder.sentIndex());
    const draft = mode === 'enter' ? this.clear.fullscreenDraft() : '';
    if (!draft) return pending.split('');
    // The draft is shown where it will be queued: behind the unsent text, separated by a space
    return (pending && !/\s$/.test(pending) ? pending + ' ' + draft : pending + draft).split('');
  });

  /**
   * True when the next sent character will open a new conversation line (the
   * last line is empty or belongs to another source, name or colour). The
   * pending text is then drawn one row lower, so the sent line fills the row
   * above it and the pending text does not jump when its first letter is played.
   */
  readonly encoderStartsNewLine = computed(() => {
    const s = this.settings.settings();
    const last = this.displayBuffers.fullscreenConversation.lines().at(-1);
    if (!last) return true;
    return last.type !== s.encoderSource
      || last.name !== this.displayBuffers.displayNameFor(s.encoderSource, s.encoderName || undefined)
      || last.color !== (s.encoderColor || undefined);
  });

  constructor(
    public settings: SettingsService,
    public decoder: MorseDecoderService,
    public encoder: MorseEncoderService,
    private displayBuffers: DisplayBufferService,
    private keyer: KeyerService,
    private mouseKeyer: MouseKeyerService,
    public practice: PracticeService,
    public sendPractice: SendPracticeService,
    public ebook: EbookService,
    public kochHelp: KochHelpService,
    private startCountdown: StartCountdownService,
    private audioGate: AudioGateService,
    public transcriptSave: TranscriptSaveService,
    public audioFile: AudioFileService,
    private clear: ClearService,
    private sanitizer: DomSanitizer,
  ) {
    // The reveal button is disabled without text, so a hold cannot end by itself when the text goes
    effect(() => {
      if (!this.displayBuffers.fullscreenConversation.hasText()) this.revealing = false;
    });
  }

  /**
   * Active blur mode derived from settings.
   * Returns null when blur is disabled, otherwise the appliesTo value.
   * In practice mode with blur/typealong feedback, blurs the practice source.
   */
  get blurMode(): 'rx' | 'tx' | 'both' | null {
    const s = this.settings.settings();
    // A book is read as it is: the text blur setting does not apply; only the practice's own Blurred and Type-along blur it
    if (this.ebook.active() && (s.encoderMode !== 'practice' || this.practice.feedbackMode() === 'listen')) return null;
    if (s.encoderMode === 'send-practice') return null;
    if (s.encoderMode === 'practice' && this.inputMode === 'key') return null;
    if (s.encoderMode === 'practice' && (this.practice.feedbackMode() === 'blur' || this.practice.feedbackMode() === 'typealong')) {
      if (this.practice.feedback().length > 0) {
        return null;
      }
      return s.practiceSource;
    }
    return s.textBlurEnabled ? s.textBlurAppliesTo : null;
  }

  /**
   * Conversation lines from the shared fullscreen display buffer.
   * Accumulates continuously in the root-provided DisplayBufferService.
   */
  get conversationLines(): DisplayLine[] {
    return this.displayBuffers.fullscreenConversation.lines();
  }

  /** True when the conversation has text on screen; the reveal and replay buttons dim without it. */
  get hasText(): boolean {
    return this.displayBuffers.fullscreenConversation.hasText();
  }

  /** The lesson help button is offered where the Koch practice is on screen (Copy in Type mode, Send in Key mode). */
  get kochHelpShown(): boolean {
    const kind = this.kochHelp.kind();
    return (kind === 'copy' && this.practiceView) || (kind === 'send' && this.sendPracticeView);
  }

  /** The help cannot start while a round plays or something else is being sent or replayed. */
  get kochHelpDisabled(): boolean {
    if (this.kochHelp.playing()) return false;
    if (this.kochHelp.mode() === 'countdown' || this.encoder.isSending() || this.encoder.replayPending()) return true;
    return this.kochHelp.kind() === 'copy' && this.practice.state() === 'playing';
  }

  /**
   * The help overlay starts where the conversation does, so it leaves the Send prompt above it uncovered. The offset is
   * layout, which is only known after the view is drawn, so it is set on the element here rather than bound in the template.
   */
  private placeKochOverlay(): void {
    const overlay = this.kochOverlayRef?.nativeElement;
    const top = this.conversationAreaRef?.nativeElement.offsetTop;
    if (overlay && top !== undefined) overlay.style.top = `${top}px`;
  }

  /** Play the lesson's new characters, or stop them. */
  onKochHelp(): void {
    this.kochHelp.toggle();
    this.requestTypeInputFocus();
  }

  /** The Send on Enter / Live toggle: shown while typing (Type input) in those two modes. */
  get typingModeShown(): boolean {
    const mode = this.settings.settings().encoderMode;
    return this.inputMode === 'type' && (mode === 'enter' || mode === 'live');
  }

  /** The caption beside the Send on Enter / Live switch after a flip */
  readonly typingCaption = new TypingCaption();

  get typingModeLabel(): string {
    return this.settings.settings().encoderMode === 'live'
      ? 'Live: each letter is sent as you type. Switch to Send on Enter'
      : 'Send on Enter. Switch to Live';
  }

  /** Switch between Send on Enter and Live (saved at once, like the main screen's Mode select) and keep typing. */
  toggleTypingMode(): void {
    const toLive = this.settings.settings().encoderMode !== 'live';
    this.settings.updateAndPersist({ encoderMode: toLive ? 'live' : 'enter' });
    this.requestTypeInputFocus();
    if (!toLive) {
      this.typingCaption.show(TYPING_CAPTION.enter);
      return;
    }
    // Text waiting to be sent (typed in Send on Enter, or a draft) goes out now, as in Live it would have gone as typed
    const hasDraft = this.clear.fullscreenDraft().trim() !== '';
    const hasUnsent = !this.encoder.replayMode() && !this.encoder.isSending()
      && this.encoder.buffer().length > this.encoder.sentIndex();
    if (!hasDraft && !hasUnsent) {
      this.typingCaption.show(TYPING_CAPTION.live);
      return;
    }
    const send = (): void => {
      if (hasDraft) this.sendDraft();
      else if (!this.encoder.isSending()) this.encoder.startTx();
      this.typingCaption.show(TYPING_CAPTION.liveSent);
    };
    if (this.audioGate.needsWake()) {
      this.typingCaption.show(TYPING_CAPTION.live);
      void this.audioGate.ensureSound().then(ok => {
        if (ok) send();
        else this.typingCaption.show(TYPING_CAPTION.liveNotSentFullscreen);
      });
    } else {
      send();
    }
  }

  /** The replay button is offered in Send on Enter and Live (above Save, like above Reveal while the text is blurred) and with blurred text. */
  get replayShown(): boolean {
    const mode = this.settings.settings().encoderMode;
    return !!this.blurMode || mode === 'enter' || mode === 'live';
  }

  /** Whether the replay button can be pressed (while a replay waits it becomes the stop button). */
  get replayAvailable(): boolean {
    // The lesson help is a replay too, but the help button owns it
    if (this.kochHelp.playing()) return false;
    if (this.encoder.replayPending()) return true;
    if (this.replayBlocked) return false;
    if (this.isPractice) return this.practice.replayableText() !== '';
    if (!this.hasText) return false;
    return !this.encoder.isSending() && this.displayBuffers.fullscreenConversation.lastLine() !== null;
  }

  /** True while a replay is playing or paused; the button then stops it. */
  get replayStops(): boolean {
    return this.encoder.replayPending() && !this.kochHelp.playing();
  }

  /** True while the "Replay last:" question of the replay button is open. */
  replayMenuOpen = false;

  /** Why the replay button cannot be used right now, or null: an audio file is being decoded, or nothing would play the replay. */
  get replayBlocked(): string | null {
    if (this.audioFile.playing()) return 'Pause the audio file to replay';
    if (!replayHasOutput(this.settings.settings())) return 'Turn on the sidetone or another output to replay';
    return null;
  }

  /** Name and tooltip of the replay button. */
  get replayLabel(): string {
    if (!this.replayStops && !this.replayAvailable && this.replayBlocked) return this.replayBlocked;
    return this.replayStops ? 'Stop replay' : 'Replay the last character, ' + this.replayWordLabel.toLowerCase() + ' or line';
  }

  /** The choices the replay question offers for the text on screen (or the played part of the practice sequence). */
  get replayChoices(): ReplayUnit[] {
    if (this.isPractice) return replayChoices(this.practice.replayableText(), this.practice.pausedMidWord());
    return replayChoices(this.displayBuffers.fullscreenConversation.lastLine()?.text ?? '');
  }

  /** The name of a word or group in the tooltip: Word, or Group / Callsign where the practice content has no words. */
  get replayWordLabel(): string {
    return replayWordLabel(this.settings.settings());
  }

  /** The text of one choice of the replay question. */
  replayChoiceLabel(unit: ReplayUnit): string {
    return replayChoiceLabel(unit, this.settings.settings(), this.isPractice && this.practice.pausedMidWord());
  }

  /**
   * The replay button stops a replay that is playing or paused. Otherwise it asks "Replay last:"
   * character, word (group, callsign) or line; see `onReplayChoice`. The practice button
   * (TX button in Type mode) pauses and resumes the replay.
   */
  onReplay(): void {
    if (this.encoder.replayPending()) {
      this.replayMenuOpen = false;
      if (this.isPractice) this.practice.stopReplay();
      else this.encoder.stopReplay();
      this.requestTypeInputFocus();
      return;
    }
    const choices = this.replayChoices;
    if (choices.length === 1) {
      this.onReplayChoice(choices[0]);
      return;
    }
    this.replayMenuOpen = !this.replayMenuOpen;
    if (this.replayMenuOpen) {
      setTimeout(() => document.querySelector<HTMLElement>('.fs-replay-menu .pill-btn')?.focus());
    } else {
      this.requestTypeInputFocus();
    }
  }

  /**
   * Replay the chosen end of what is on screen without drawing it again. In practice it is the completed
   * part of the sequence; otherwise the last line is sent through the encoder's outputs, after the app's
   * confirmation when they are external.
   */
  onReplayChoice(unit: ReplayUnit): void {
    this.replayMenuOpen = false;
    if (this.isPractice) {
      this.practice.replay(unit);
    } else {
      const part = this.displayBuffers.fullscreenConversation.lastPart(unit);
      if (part) this.replayRequested.emit({ text: part, shown: replaySourceOf(this.displayBuffers.fullscreenConversation.lastLine()) });
    }
    this.requestTypeInputFocus();
  }

  /** Close the question without replaying (Escape) and give focus back to the replay button. */
  closeReplayMenu(event?: Event): void {
    event?.preventDefault();
    this.replayMenuOpen = false;
    document.querySelector<HTMLElement>('.fs-replay-wrap > .fs-float-btn')?.focus();
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.replayMenuOpen = false;
  }

  /** Start revealing blurred text (momentary hold) */
  onRevealStart(event: Event): void {
    event.preventDefault();
    this.revealing = true;
  }

  /** Stop revealing blurred text */
  onRevealEnd(): void {
    this.revealing = false;
  }

  ngOnInit(): void {
    // Scroll to bottom on open so any existing text is visible
    this.needsScroll = true;
  }

  ngOnDestroy(): void {
    this.typingCaption.destroy();
    this.releaseKeyboardHeldButtons();
    // Detach mouse keyer from the conversation area
    if (this.mouseAttached && this.conversationAreaRef) {
      this.mouseKeyer.detach(this.conversationAreaRef.nativeElement);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    // When the viewport keyboard state changes (e.g., keyboard appears/disappears),
    // trigger a scroll to ensure content stays visible
    if (changes['viewportKeyboardOpen']) {
      this.needsScroll = true;
    }
    if (changes['inputMode']) {
      this.needsTypeInputFocus = this.inputMode === 'type';
      if (this.inputMode === 'key') this.typeInputRef?.nativeElement.blur();
      this.updateMouseKeyerAttachment();
    }
  }

  ngAfterViewChecked(): void {
    this.placeKochOverlay();
    this.updateMouseKeyerAttachment();
    const celebrating = this.celebrating;
    // Close the on-screen keyboard once, so the fireworks get the whole screen
    if (celebrating && !this.wasCelebrating) this.focusMain();
    this.wasCelebrating = celebrating;
    // A practice result needs the whole screen: on a touch device the keyboard is put away as the result appears
    const resultShown = this.practiceView && this.practice.resultShown();
    if (resultShown && !this.wasResultShown && isTouchDevice()) {
      this.needsTypeInputFocus = false;
      this.focusMain();
    }
    this.wasResultShown = resultShown;
    if (this.needsTypeInputFocus && !celebrating && this.focusTypeInput()) {
      this.needsTypeInputFocus = false;
    }

    // Detect content changes for auto-scroll
    if (this.conversationAreaRef) {
      const el = this.conversationAreaRef.nativeElement;
      if (el.scrollHeight !== this.lastScrollHeight) {
        this.lastScrollHeight = el.scrollHeight;
        this.needsScroll = true;
      }
    }

    // Auto-scroll to bottom on every content change
    if (this.needsScroll && this.conversationAreaRef) {
      const el = this.conversationAreaRef.nativeElement;
      const behavior = this.viewportKeyboardOpen ? 'instant' as ScrollBehavior : 'smooth' as ScrollBehavior;
      el.scrollTo({ top: el.scrollHeight, behavior });
      this.needsScroll = false;
    }
  }

  // ---- Text formatting (delegates to shared utility functions) ----

  /** Format a display line with optional name prefix and prosign/emoji styling.
   *  The last line is still being written, so a trigger word at its end waits for a space. */
  formatLine(line: DisplayLine, index: number): SafeHtml {
    const mark = this.playMark();
    return formatLine(line, this.textSettings(), this.sanitizer, index < this.conversationLines.length - 1, mark?.line === index ? mark : null);
  }

  /** The character of the last line that a replay is sounding, for the highlight. */
  private readonly playMark = computed(() => replayMarkInLines(this.displayBuffers.fullscreenConversation.lines(), this.encoder.replayCursor()));

  /** Format encoder text without applying emoji replacements while it is pending. */
  formatPendingText(text: string): SafeHtml {
    return formatText(text, this.textSettings(), this.sanitizer);
  }

  /** Practice text is shown as played: `=` stays `=` instead of becoming <BT>. */
  private textSettings(): AppSettings {
    const s = this.settings.settings();
    return s.encoderMode === 'practice' && s.showProsigns ? { ...s, showProsigns: false } : s;
  }

  /** Select Key or Type message without sending or changing saved settings. */
  selectInputMode(mode: 'key' | 'type'): void {
    if (mode !== this.inputMode) this.inputModeChange.emit(mode);
  }

  /** True when the encoder holds unsent text, including a replay that is paused. */
  get hasTextToTransmit(): boolean {
    return this.encoder.replayPending() || this.encoder.buffer().slice(this.encoder.sentIndex()).trim().length > 0;
  }

  /** Start or stop the current encoder transmission. */
  toggleTx(): void {
    this.toggleEncoder();
    this.requestTypeInputFocus();
  }

  /** Pause or stop a send; start or resume one (a paused replay too) after the Start Countdown when it is on. */
  private toggleEncoder(): void {
    if (this.encoder.isSending()) {
      this.encoder.toggleTx();
    } else if (this.encoder.replayPending()) {
      this.startCountdown.run(() => {
        if (!this.encoder.isSending()) this.encoder.startTx();
      }, { resuming: true, replay: true });
    } else if (this.hasTextToTransmit) {
      this.startCountdown.run(() => {
        if (!this.encoder.isSending()) this.encoder.startTx();
      }, { resuming: this.encoder.sentIndex() > 0 });
    }
  }

  /** Start, check or advance Send practice (the single practice button). */
  sendPracticeAction(): void {
    this.sendPractice.advance();
  }

  /** "Hear it first": play the prompt on this device, or stop it. */
  sendPracticePromptAudio(): void {
    if (this.sendPractice.promptPlaying()) this.sendPractice.stopPrompt();
    else this.sendPractice.playPrompt();
  }

  /** Whether "Hear it first" has nothing to play it on: it stays on this device (sidetone, vibration). */
  get promptSilent(): boolean {
    return !replayHasOutput(this.settings.settings(), true);
  }

  /** Start, advance, pause, or resume the active practice flow. */
  practiceAction(): void {
    if (this.practice.feedbackMode() === 'typealong') {
      if (this.practice.state() === 'playing') {
        this.practice.pause();
      } else if (this.practice.state() === 'paused') {
        this.practice.resume();
      } else {
        this.practice.advanceTypeAlongSession();
      }
      this.requestTypeInputFocus();
      return;
    }
    if (this.practice.state() === 'finished') this.practice.next();
    else if (this.practice.state() === 'playing') this.practice.pause();
    else if (this.practice.state() === 'paused') this.practice.resume();
    else this.practice.start();
  }

  /** Route the hidden native input through the existing encoder or type-along path. */
  onTypeInput(event: Event): void {
    const inputEvent = event as InputEvent;
    const input = event.target as HTMLInputElement;
    const isPractice = this.settings.settings().encoderMode === 'practice';
    const typeAlong = isPractice && this.practice.feedbackMode() === 'typealong';
    if (typeAlong && ['playing', 'paused', 'finished'].includes(this.practice.state())) {
      if (inputEvent.inputType.startsWith('delete')) {
        this.practice.userInput.set(this.practice.userInput().slice(0, -1));
      } else if (inputEvent.data) {
        // Only the first of several spaces typed in a row counts
        let answer = this.practice.userInput();
        for (const char of inputEvent.data.toUpperCase()) {
          if (/\s/.test(char) && /\s$/.test(answer)) continue;
          answer += char;
        }
        this.practice.userInput.set(answer);
      }
    } else if (!isPractice && this.typesIntoDraft) {
      // While a send runs, new text is a new message: it is queued behind the send when Enter is pressed
      if (inputEvent.inputType.startsWith('delete')) {
        this.clear.fullscreenDraft.set(this.clear.fullscreenDraft().slice(0, -1));
      } else if (inputEvent.data) {
        let draft = this.clear.fullscreenDraft();
        for (const char of inputEvent.data) {
          if (/\s/.test(char) && (draft === '' || /\s$/.test(draft))) continue;
          draft += char.toUpperCase();
        }
        this.clear.fullscreenDraft.set(draft);
      }
    } else if (!isPractice) {
      if (inputEvent.inputType.startsWith('delete')) {
        const buffer = this.encoder.buffer();
        const minimum = this.encoder.isSending() && !this.encoder.replayMode()
          ? this.encoder.sentIndex() + 1 : this.encoder.sentIndex();
        if (buffer.length > minimum) this.encoder.setBuffer(buffer.slice(0, -1));
      } else if (inputEvent.data) {
        const data = inputEvent.data;
        if (this.settings.settings().encoderMode === 'live' && this.audioGate.needsWake()) {
          // Live sends at once: the sound is turned on first, and the letters go in when it is audible (or the wait ends)
          void this.audioGate.ensureSound().then(() => this.enqueueTyped(data));
        } else {
          this.enqueueTyped(data);
        }
      }
    }
    this.resetTypeInput(input);
  }

  private enqueueTyped(data: string): void {
    for (const char of data) {
      // Ignore a space at the start of a message or right after another space
      const buffer = this.encoder.buffer();
      if (/\s/.test(char) && (buffer.length <= this.encoder.sentIndex() || /\s$/.test(buffer))) continue;
      this.encoder.enqueue(char);
    }
  }

  /** Headset or media Play/Pause key: the same as Enter or the Play/Pause button for the current mode. */
  mediaPlayPause(): void {
    const s = this.settings.settings();
    if (this.audioFile.loaded()) {
      if (this.audioFile.playing()) this.audioFile.pause();
      else void this.audioFile.play();
    } else if (cwDecoderOn(s)) {
      return;
    } else if (s.encoderMode === 'practice') {
      this.practiceAction();
    } else if (s.encoderMode === 'send-practice') {
      this.sendPracticeAction();
    } else if (s.encoderMode === 'enter') {
      this.enterInTypeMode();
    } else {
      this.toggleTx();
    }
  }

  /** Media control set to replay a word or line: the replay button with the unit chosen; a press while a replay plays stops it. */
  mediaReplay(unit: ReplayUnit): boolean {
    if (this.replayStops) this.onReplay();
    else if (this.replayAvailable) this.onReplayChoice(unit);
    else return false;
    return true;
  }

  /** Keep Enter aligned with the existing Send on Enter and practice actions. */
  onTypeKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (this.settings.settings().encoderMode === 'practice') this.practiceAction();
    else if (this.settings.settings().encoderMode === 'enter') this.enterInTypeMode();
  }

  /** Typed characters wait in the draft while a send runs (or while one is already waiting), as the main screen's box does. */
  private get typesIntoDraft(): boolean {
    if (this.settings.settings().encoderMode !== 'enter' || this.encoder.replayMode()) return false;
    return this.encoder.isSending() || this.clear.fullscreenDraft() !== '';
  }

  /** Enter in Send on Enter: queue the draft behind the unsent text with a space, or start the new text; with no draft it starts or pauses the send. */
  private enterInTypeMode(): void {
    const draft = this.clear.fullscreenDraft().trim();
    if (!draft) {
      this.clear.fullscreenDraft.set('');
      this.toggleEncoder();
      return;
    }
    if (this.encoder.replayPending()) this.encoder.stopReplay();
    // Text queued behind a send that is running needs no countdown; a new start waits for it, with the draft still on screen
    const buffer = this.encoder.buffer();
    if (this.encoder.isSending() && buffer.length > this.encoder.sentIndex()) {
      this.sendDraft();
      return;
    }
    this.startCountdown.run(() => this.sendDraft(), { resuming: this.encoder.buffer().length > this.encoder.sentIndex() && this.encoder.sentIndex() > 0 });
  }

  private sendDraft(): void {
    const draft = this.clear.fullscreenDraft().trim();
    this.clear.fullscreenDraft.set('');
    if (!draft) return;
    if (this.encoder.replayPending()) this.encoder.stopReplay();
    const buffer = this.encoder.buffer();
    if (buffer.length > this.encoder.sentIndex()) {
      this.encoder.enqueue(buffer && !/\s$/.test(buffer) ? ' ' + draft : draft);
      if (!this.encoder.isSending()) this.encoder.startTx();
    } else {
      this.encoder.submitText(draft);
    }
  }

  /** Return typing focus after an action button has taken it. */
  private requestTypeInputFocus(): void {
    if (this.inputMode !== 'type') return;
    this.needsTypeInputFocus = true;
  }

  /** Refocus typing when the conversation is clicked in Type mode. */
  onConversationClick(): void {
    // Reading a book needs no typing, so the on-screen keyboard must not come up
    if (this.inputMode === 'type' && !this.celebrating && (!this.ebookView || this.practice.feedbackMode() === 'typealong')) this.focusTypeInput();
  }

  /**
   * Focus the hidden native input (no visible text box). Called synchronously
   * from the toggle click so mobile browsers raise the on-screen keyboard.
   */
  focusTypeInput(): boolean {
    const input = this.typeInputRef?.nativeElement;
    if (!input) return false;
    input.focus({ preventScroll: true });
    this.resetTypeInput(input);
    return document.activeElement === input;
  }

  /** Move focus to the conversation window; this also closes the on-screen keyboard. */
  focusMain(): void {
    this.typeInputRef?.nativeElement.blur();
    this.conversationAreaRef?.nativeElement.focus({ preventScroll: true });
  }

  /** Retain a sentinel character so virtual-keyboard deletion emits input events. */
  private resetTypeInput(input: HTMLInputElement): void {
    input.value = ' ';
    input.setSelectionRange(1, 1);
  }

  /** Attach mouse keying only when the conversation is intentionally in Key mode. */
  private updateMouseKeyerAttachment(): void {
    const conversation = this.conversationAreaRef?.nativeElement;
    if (!conversation) return;
    if (this.inputMode === 'key' && !this.mouseAttached) {
      this.mouseKeyer.attach(conversation);
      this.mouseAttached = true;
    } else if (this.inputMode === 'type' && this.mouseAttached) {
      this.mouseKeyer.detach(conversation);
      this.mouseAttached = false;
    }
  }

  // ---- Touch keyer handlers ----

  private touchMouseActive = new Set<string>();

  /** Handle touch events on the touch keyer overlay buttons */
  onTouchKey(button: 'straight' | 'left' | 'right', down: boolean, event: Event): void {
    event.preventDefault();
    this.dispatchTouchButton(button, down);
  }

  /** Send a keyboard press-and-hold from a focused fullscreen touch-keyer button. */
  onTouchKeyboardKey(
    button: 'straight' | 'left' | 'right',
    down: boolean,
    event: KeyboardEvent,
  ): void {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (down) {
      if (this.keyboardHeldButtons.has(button)) return;
      this.keyboardHeldButtons.add(button);
    } else {
      if (!this.keyboardHeldButtons.has(button)) return;
      this.keyboardHeldButtons.delete(button);
    }
    this.dispatchTouchButton(button, down);
  }

  /** Release held keyboard keys when focus leaves a keyer button. */
  onTouchKeyBlur(): void {
    this.releaseKeyboardHeldButtons();
  }

  @HostListener('window:blur')
  onWindowBlur(): void {
    this.releaseKeyboardHeldButtons();
  }

  /** Handle mouse events on the touch keyer overlay buttons (for desktop testing) */
  onTouchMouseKey(button: 'straight' | 'left' | 'right', down: boolean, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (down) {
      if (this.touchMouseActive.has(button)) return;
      this.touchMouseActive.add(button);
    } else {
      if (!this.touchMouseActive.has(button)) return;
      this.touchMouseActive.delete(button);
    }
    this.dispatchTouchButton(button, down);
  }

  /**
   * Dispatch a touch/mouse button press to the keyer service.
   *
   * Passes the touch keyer's configured decoder source and the
   * appropriate InputPath so keyer events are tagged correctly
   * and routed through the correct decoder pipeline.
   *
   * Haptic vibration (when enabled) is handled globally by
   * VibrationOutputService, triggered from MorseDecoderService on
   * every key-down/key-up — no vibration logic needed here.
   */
  private dispatchTouchButton(button: 'straight' | 'left' | 'right', down: boolean): void {
    const s = this.settings.settings();
    const source = s.touchKeyerSource;
    const opts = { name: s.touchKeyerName || undefined, color: s.touchKeyerColor || undefined };
    if (button === 'straight') {
      this.keyer.straightKeyInput(down, source, false, 'touchStraightKey', opts);
      return;
    }

    const reverse = s.touchReversePaddles;
    const element = button === 'left' ? 'dit' : 'dah';
    const effective = reverse ? (element === 'dit' ? 'dah' : 'dit') : element;
    if (effective === 'dit') {
      this.keyer.ditPaddleInput(down, source, false, 'touchPaddle', s.touchPaddleMode, opts);
    } else {
      this.keyer.dahPaddleInput(down, source, false, 'touchPaddle', s.touchPaddleMode, opts);
    }
  }

  /**
   * Switch the full-screen touch keyer between straight key and paddles. Anything held is let go
   * first, and the choice is saved at once like the main screen's toggle.
   */
  toggleTouchMode(): void {
    this.releaseKeyboardHeldButtons();
    this.touchMouseActive.clear();
    (['straight', 'left', 'right'] as const).forEach(button => this.dispatchTouchButton(button, false));
    const mode = this.settings.settings().touchKeyerMode;
    this.settings.updateAndPersist({ touchKeyerMode: mode === 'straight' ? 'paddle' : 'straight' });
  }

  private releaseKeyboardHeldButtons(): void {
    for (const button of this.keyboardHeldButtons) {
      this.dispatchTouchButton(button, false);
    }
    this.keyboardHeldButtons.clear();
  }

  /** Returns the effective paddle element for a touch button, accounting for reverse */
  effectiveTouchElement(button: 'left' | 'right'): 'dit' | 'dah' {
    const s = this.settings.settings();
    const element = button === 'left' ? 'dit' : 'dah';
    return s.touchReversePaddles ? (element === 'dit' ? 'dah' : 'dit') : element;
  }
}
