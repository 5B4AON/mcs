/**
 * Morse Code Studio
 */

import { ArrowNavDirective } from '../../arrow-nav.directive';
import {
  Component, EventEmitter, Input, Output, OnInit, OnDestroy,
  HostListener
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CollapseDirective } from '../../collapse.directive';
import { MorseSpeedsComponent } from '../../morse-speeds/morse-speeds.component';
import { Subscription } from 'rxjs';
import { SettingsService, AppSettings, ModalDisplaySettings, MIN_FULLSCREEN_LINE_SPACING } from '../../../services/settings.service';
import { AudioDeviceService } from '../../../services/audio-device.service';
import { MorseDecoderService } from '../../../services/morse-decoder.service';
import { MorseEncoderService } from '../../../services/morse-encoder.service';
import { DisplayBufferService } from '../../../services/display-buffer.service';
import { FirebaseRtdbService } from '../../../services/firebase-rtdb.service';
import { PracticeService } from '../../../services/practice.service';
import { LensService } from '../../../services/lens.service';
import { ViewportService } from '../../../services/viewport.service';
import { ModalBackService } from '../../../services/modal-back.service';
import { ClearService } from '../../../services/clear.service';
import { EbookService } from '../../../services/ebook.service';
import { FULLSCREEN_FONTS, FullscreenFont, FullscreenFontId } from '../../../fullscreen-fonts';
import {
  FONT_LEVEL_MAX, FONT_LEVEL_MIN, FONT_LEVEL_STEP, FontFit, fontLevelDescription, fontLevelOf, fontScaleUsable, fontSizeAtLevel
} from '../font-scale';

/**
 * Fullscreen modal toolbar component.
 *
 * Renders the top bar of the fullscreen modal with:
 * - Close button
 * - CW level meter (when CW input is enabled)
 * - WPM indicator pills (read-only, hidden on narrow screens)
 * - Firebase RTDB connection status icon
 * - Clear conversation context menu
 * - Kebab menu with interactive WPM controls, display customisation
 *   (font size, line spacing, colours), and navigation buttons
 *
 * Services are injected directly — no @Input pass-through from parent
 * needed for settings state, decoder/encoder WPM values, or RTDB status.
 */
@Component({
  selector: 'app-fs-toolbar',
  standalone: true,
  imports: [ArrowNavDirective, FormsModule, CollapseDirective, MorseSpeedsComponent],
  templateUrl: './fs-toolbar.component.html',
  styleUrls: ['./fs-toolbar.component.css'],
})
export class FsToolbarComponent implements OnInit, OnDestroy {
  /** Temporary fullscreen input choice. */
  @Input() inputMode: 'key' | 'type' = 'key';

  /** True while Lens mode is on. */
  @Input() lensMode = false;

  /** Emitted when the user switches Lens on or off. */
  @Output() lensToggle = new EventEmitter<void>();

  /** False in the practice modes and with a book, which need their buttons (Vintage Look hides them). */
  @Input() vintageAllowed = true;

  /** Measured smallest, base and largest sizes and line width of the text view, which set the font size scale. */
  @Input() fontFit: FontFit = { min: 12, base: 24, cap: 24, line: 0 };

  /** Emitted when the user chooses Vintage Look; the full screen asks for confirmation. */
  @Output() vintageRequested = new EventEmitter<void>();

  /** Emitted when the user clicks the close button */
  @Output() closeRequest = new EventEmitter<void>();
  /** Emitted when the user changes the temporary fullscreen input choice. */
  @Output() inputModeChange = new EventEmitter<'key' | 'type'>();

  /** Emitted when the user requests the help dialog */
  @Output() helpRequested = new EventEmitter<void>();

  /** Emitted when the user requests the symbols reference */
  @Output() symbolsRefRequested = new EventEmitter<void>();

  /** Emitted when the user opens Settings from the menu */
  @Output() settingsRequested = new EventEmitter<void>();

  /** Emitted when the user opens the Setup Wizard from the menu */
  @Output() wizardRequested = new EventEmitter<void>();

  /** Emitted when the user opens Presets from the menu */
  @Output() presetsRequested = new EventEmitter<void>();

  /** Fonts offered in the kebab menu. */
  readonly fonts = FULLSCREEN_FONTS;

  /** The font list sits open under the Font pill; it closes when a font is chosen or the menu closes. */
  fontListOpen = false;

  /** The font in use (an unknown stored id shows the default). */
  get currentFont(): FullscreenFont {
    const id = this.settings.settings().fullscreenFont;
    return FULLSCREEN_FONTS.find(f => f.id === id) ?? FULLSCREEN_FONTS[0];
  }

  /** Close the menu first, so its Back entry is gone before the confirmation question opens. */
  startVintage(): void {
    this.fsKebabOpen = false;
    this.vintageRequested.emit();
  }

  /** The menu stays open so the new state can be read; it applies the next time Vintage Look starts. */
  toggleVintagePaper(): void {
    this.settings.update({ vintagePaper: !this.settings.settings().vintagePaper });
    this.saveSettings();
  }

  toggleFontList(): void {
    this.fontListOpen = !this.fontListOpen;
  }

  chooseFont(id: FullscreenFontId): void {
    this.settings.update({ fullscreenFont: id });
    this.saveSettings();
    this.fontListOpen = false;
  }

  // ---- Menu state ----
  private kebabOpen = false;
  private releaseKebabBack: (() => void) | null = null;
  private stylingResetTimer: ReturnType<typeof setTimeout> | null = null;

  get fsKebabOpen(): boolean {
    return this.kebabOpen;
  }

  /**
   * Closing the menu collapses Styling again, one tick later, when the menu is already hidden,
   * so the section never visibly slides shut. The menu always opens with Styling collapsed.
   */
  set fsKebabOpen(open: boolean) {
    if (open !== this.kebabOpen) {
      // While the menu is open, the browser Back button closes it
      if (open) {
        this.releaseKebabBack = this.modalBack.open(() => {
          this.kebabOpen = false;
          this.releaseKebabBack = null;
          this.scheduleStylingReset();
        });
      } else {
        this.releaseKebabBack?.();
        this.releaseKebabBack = null;
      }
    }
    this.kebabOpen = open;
    this.scheduleStylingReset();
  }

  private scheduleStylingReset(): void {
    const open = this.kebabOpen;
    if (this.stylingResetTimer) {
      clearTimeout(this.stylingResetTimer);
      this.stylingResetTimer = null;
    }
    if (!open && (this.stylingOpen || this.speedsOpen || this.fontListOpen)) {
      this.stylingResetTimer = setTimeout(() => {
        this.stylingOpen = false;
        this.speedsOpen = false;
        this.fontListOpen = false;
        this.stylingResetTimer = null;
      }, 0);
    }
  }

  /** Text styling controls and Morse Speeds are shown only while expanded, one at a time; the menu always opens with both collapsed */
  stylingOpen = false;
  speedsOpen = false;

  toggleStyling(): void {
    this.stylingOpen = !this.stylingOpen;
    if (this.stylingOpen) this.speedsOpen = false;
    else this.fontListOpen = false;
  }

  toggleSpeeds(): void {
    this.speedsOpen = !this.speedsOpen;
    if (this.speedsOpen) this.stylingOpen = false;
  }
  fsKebabMaxHeight: number | null = null;
  clearMenuOpen = false;

  private subs: Subscription[] = [];

  constructor(
    public settings: SettingsService,
    public decoder: MorseDecoderService,
    public encoder: MorseEncoderService,
    public rtdb: FirebaseRtdbService,
    private devices: AudioDeviceService,
    private displayBuffers: DisplayBufferService,
    private practice: PracticeService,
    private lens: LensService,
    private viewport: ViewportService,
    private modalBack: ModalBackService,
    public clear: ClearService,
    public ebook: EbookService,
  ) {}

  /** Close the menu when a press lands outside it, even on controls that stop the click (touch keyers) */
  private readonly outsidePressHandler = (event: PointerEvent): void => {
    if (this.fsKebabOpen && !(event.target as Element | null)?.closest?.('.fs-kebab-wrapper')) {
      this.fsKebabOpen = false;
    }
  };

  ngOnInit(): void {
    document.addEventListener('pointerdown', this.outsidePressHandler, true);
  }

  ngOnDestroy(): void {
    if (this.fontHoldTimer !== null) clearTimeout(this.fontHoldTimer);
    this.releaseKebabBack?.();
    this.releaseKebabBack = null;
    if (this.stylingResetTimer) clearTimeout(this.stylingResetTimer);
    document.removeEventListener('pointerdown', this.outsidePressHandler, true);
    this.subs.forEach(s => s.unsubscribe());
  }

  /** Close kebab and clear menus on any document click (outside stopPropagation wrappers) */
  @HostListener('document:click')
  onDocumentClick(): void {
    this.fsKebabOpen = false;
    this.clearMenuOpen = false;
  }

  toggleFsKebab(): void {
    this.fsKebabOpen = !this.fsKebabOpen;
    if (this.fsKebabOpen) {
      this.stylingOpen = false;
      this.updateKebabMaxHeight();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.fsKebabOpen) this.updateKebabMaxHeight();
  }

  /** Let the open kebab menu use the whole height below its button; it scrolls only when the content is taller */
  private updateKebabMaxHeight(): void {
    const trigger = document.querySelector<HTMLElement>('.fs-kebab-wrapper > .kebab-btn');
    if (!trigger) return;
    const viewportHeight = this.viewport.menuHeight();
    // 4px gap under the button plus 8px of breathing room at the bottom
    this.fsKebabMaxHeight = Math.max(120, Math.floor(viewportHeight - trigger.getBoundingClientRect().bottom - 12));
  }

  /** Dismiss the open toolbar menu on Escape without closing fullscreen itself. */
  onToolbarKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;

    const clearTrigger = event.currentTarget instanceof HTMLElement
      ? event.currentTarget.querySelector<HTMLButtonElement>('.fs-clear-btn')
      : null;
    const kebabTrigger = event.currentTarget instanceof HTMLElement
      ? event.currentTarget.querySelector<HTMLButtonElement>('.fs-kebab-wrapper > .kebab-btn')
      : null;
    if (this.clearMenuOpen) {
      event.preventDefault();
      event.stopPropagation();
      this.clearMenuOpen = false;
      clearTrigger?.focus();
    } else if (this.fsKebabOpen) {
      event.preventDefault();
      event.stopPropagation();
      this.fsKebabOpen = false;
      kebabTrigger?.focus();
    }
  }

  /** Copy practice is typed and Send practice is keyed, so the Key/Type toggle is locked while either is the mode. */
  get inputLocked(): boolean {
    const mode = this.settings.settings().encoderMode;
    return mode === 'send-practice' || mode === 'practice';
  }

  /** Why the toggle is locked, for its tooltip and accessible name. */
  get inputLockedReason(): string {
    return this.settings.settings().encoderMode === 'send-practice'
      ? 'Send practice is keyed, so the view stays in Key mode'
      : 'Copy practice is typed, so the view stays in Type mode';
  }

  /** Toggle between mapped-key keying and text entry without changing settings. */
  toggleInputMode(): void {
    if (this.inputLocked) return;
    this.inputModeChange.emit(this.inputMode === 'key' ? 'type' : 'key');
  }

  // ---- Settings change handlers ----

  /** Handle generic setting changes from select/input elements */
  onSettingChange(key: keyof AppSettings, event: Event): void {
    const el = event.target as HTMLInputElement;
    let value: string | number = el.value;
    if (el.type === 'number' || el.type === 'range') {
      value = parseFloat(el.value);
    }
    // When switching away from practice mode, reset practice state
    if (key === 'encoderMode' && this.settings.settings().encoderMode === 'practice' && value !== 'practice') {
      this.practice.reset();
    }
    this.settings.update({ [key]: value } as Partial<AppSettings>);
    this.saveSettings();
  }

  /** Handle modal display setting changes (font size, spacing, colours) */
  onModalDisplayChange(key: keyof ModalDisplaySettings, event: Event): void {
    const el = event.target as HTMLInputElement;
    let value: string | number = el.value;
    if (el.type === 'number' || el.type === 'range') {
      value = parseFloat(el.value);
    }
    this.settings.updateModalDisplay({ [key]: value } as Partial<ModalDisplaySettings>);
    this.saveSettings();
  }

  readonly FONT_LEVEL_MIN = FONT_LEVEL_MIN;
  readonly FONT_LEVEL_MAX = FONT_LEVEL_MAX;
  readonly ROW_MULT_MIN = 1;
  readonly ROW_MULT_MAX = 10;

  /** Row spacing (em) at level ×1 and the step between whole levels; ×10 is the widest the setting allows (0.5) */
  private static readonly ROW_SPACING_AT_MIN = MIN_FULLSCREEN_LINE_SPACING;
  private static readonly ROW_SPACING_PER_LEVEL = (0.5 - MIN_FULLSCREEN_LINE_SPACING) / 9;

  /** Font size as a level from 1 (the smallest) to 10 (the largest that fits this screen and view), in steps of 0.5 */
  get fontLevel(): number {
    return fontLevelOf(this.settings.modalDisplay().fontSize, this.fontFit);
  }

  get fontScaleUsable(): boolean {
    return fontScaleUsable(this.fontFit);
  }

  get fontLevelTitle(): string {
    return fontLevelDescription(this.fontLevel, this.fontFit);
  }

  /** Row spacing as a whole level from ×1 to ×10, whatever the stored value is */
  get rowSpacingMultiplier(): number {
    const level = Math.round((this.settings.modalDisplay().lineSpacing - FsToolbarComponent.ROW_SPACING_AT_MIN)
      / FsToolbarComponent.ROW_SPACING_PER_LEVEL) + 1;
    return Math.min(this.ROW_MULT_MAX, Math.max(this.ROW_MULT_MIN, level));
  }

  nudgeRowSpacing(direction: -1 | 1): void {
    const level = Math.min(this.ROW_MULT_MAX, Math.max(this.ROW_MULT_MIN, this.rowSpacingMultiplier + direction));
    const spacing = FsToolbarComponent.ROW_SPACING_AT_MIN + (level - 1) * FsToolbarComponent.ROW_SPACING_PER_LEVEL;
    this.settings.updateModalDisplay({ lineSpacing: Math.round(spacing * 100) / 100 });
    this.saveSettings();
  }

  // ---- Font size: press and hold repeats ----

  private fontHoldTimer: ReturnType<typeof setTimeout> | null = null;

  /** Move the font size by `steps` levels of 0.5, stopping at level 1 and level 10 */
  private stepFontSize(direction: -1 | 1, steps: number): void {
    if (!this.fontScaleUsable) return;
    const level = this.fontLevel + direction * steps * FONT_LEVEL_STEP;
    this.settings.updateModalDisplay({ fontSize: fontSizeAtLevel(level, this.fontFit) });
  }

  private fontAtLimit(direction: -1 | 1): boolean {
    return !this.fontScaleUsable || (direction < 0 ? this.fontLevel <= FONT_LEVEL_MIN : this.fontLevel >= FONT_LEVEL_MAX);
  }

  /**
   * One step at once, then after a short pause the size keeps moving while the button is held,
   * a little faster the longer it is held (the delay shrinks and, later, the step grows), so the whole
   * range takes about two seconds. The setting is saved once, on release.
   */
  startFontHold(direction: -1 | 1, event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.stopFontHold();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.stepFontSize(direction, 1);
    let delay = 240;
    let ticks = 0;
    const tick = () => {
      ticks++;
      this.stepFontSize(direction, ticks > 10 ? 2 : 1);
      if (this.fontAtLimit(direction)) {
        this.stopFontHold();
        return;
      }
      delay = Math.max(70, delay * 0.88);
      this.fontHoldTimer = setTimeout(tick, delay);
    };
    this.fontHoldTimer = setTimeout(tick, 400);
  }

  stopFontHold(): void {
    if (this.fontHoldTimer === null) return;
    clearTimeout(this.fontHoldTimer);
    this.fontHoldTimer = null;
    this.saveSettings();
  }

  /** Pointer presses are handled on press; a click with no pointer (keyboard Enter/Space) steps once */
  onFontClick(direction: -1 | 1, event: MouseEvent): void {
    if (event.detail !== 0) return;
    this.stepFontSize(direction, 1);
    this.saveSettings();
  }

  /** Handle modal display boolean toggle changes */
  onModalBoolChange(key: keyof ModalDisplaySettings, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.settings.updateModalDisplay({ [key]: checked } as Partial<ModalDisplaySettings>);
    this.saveSettings();
  }

  // ---- Clear methods ----

  /** Toggle the clear context menu; with text in only one area it clears that area at once */
  toggleClearMenu(): void {
    // With text in only one area there is nothing to choose: clear it at once
    const input = this.clear.inputHasContent();
    const output = this.clear.outputHasContent();
    if (input !== output) {
      this.clearMenuOpen = false;
      if (input) this.clear.clearInput();
      else this.clear.clearOutput();
      return;
    }
    this.clearMenuOpen = !this.clearMenuOpen;
  }

  /** Close the clear context menu */
  closeClearMenu(): void {
    this.clearMenuOpen = false;
  }

  /** Persist settings to localStorage */
  private saveSettings(): void {
    this.settings.save(
      this.devices.inputDevices(),
      this.devices.outputDevices()
    );
  }
}
