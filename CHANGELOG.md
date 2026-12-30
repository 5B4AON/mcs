# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.38.0] - 2026-12-30

### Added

- **Song details on car displays and lock screens** — With Media Controls on, a Bluetooth car display, headset screen or lock screen now shows what the app is doing: the content as the song title (for example "Random Callsigns", "Koch Lesson 5: S", or the name of the loaded e-book or recording), the mode as the album ("Copy Practice") and "Morse Code Studio" as the artist. Before, only the app's name was shown.

## [2.37.2] - 2026-12-30

### Added

- **Passthrough for paddles on MIDI Output** — A Paddle mapping can send the contacts of a paddle to an external keyer the moment they open and close, while the app decodes the same paddle. Each paddle (keyboard, MIDI, serial, mouse, touch) has its own checkbox. Touching the paddle drops text waiting on that output. The app cannot read the external keyer's settings, so the paddle mode and Keyer speed must be matched by hand.
- **External keyer settings on MIDI Output** — Each Paddle mapping has its own Paddle Mode (Iambic B, Iambic A, Ultimatic, Single Lever), speed (5–50 WPM) and word gap (7–10 dits, 8 at first), independent of the Encoder and Keyer speeds.

### Changed

- **MIDI Output sends only the inputs you tick** — "Relay from other Inputs" replaces "Relay from MIDI Input" and "Suppress other inputs", and lists every input: the Keyboard Encoder, each key and paddle, Firebase RTDB and the decoders. **Nothing is ticked at first, also in mappings saved before this version: open each MIDI Output mapping and tick its inputs, or it sends nothing.** Serial inputs can now be sent to MIDI Output as well.
- **Paddle presses that suit an external keyer** — In Paddle mode, letters are now sent the way a hand works the paddles in the chosen mode, for example one held dit for H, one held dah for O and a squeeze for C in the iambic modes. Before, every dit and dah was a press of its own, which put external keyers out of step.
- **Stopping the encoder** — A Paddle mapping finishes the letter it is sending and drops the rest.
- **Override input WPM** — This MIDI Output option now applies to Straight Key mappings only.
- **Help** — The MIDI Output section (8.4) is rewritten and explains why the external keyer's settings must match.

### Fixed

- **MIDI Output mappings kept apart** — An input ticked in one mapping no longer plays through other Paddle mappings, and a key releases only the notes it holds itself.

## [2.37.1] - 2026-12-26

### Changed

- **Higher tones for the Audio Decoder** — The tone search now covers 400–3000 Hz instead of 400–1500 Hz, for the microphone and for loaded audio files.

## [2.37.0] - 2026-12-26

### Added

- **Brighter full-screen camera view** — With Manual exposure the Video Decoder's full-screen camera view now brightens the dark picture on screen. Untick **Brighten the picture on screen** to see it as the detector does. What the detector sees is not changed.
- **Washed-out warning** — The full-screen camera view warns when the detection circle stays white, so that a blink could not be told apart.

### Changed

- **Faster camera capture** — The camera is now asked for a small picture (640 × 480) and, where it has one, a fast mode, which can give more frames per second.
- **Light decodes sooner** — The Video Decoder now starts showing text after a dot and a dash, or after three of the same, so a word of only dots or only dashes is read too. Before it needed three, with both a dot and a dash, so first letters and short words were often lost. A false letter can now appear a little more often.
- **Steadier light levels** — The Video Decoder now holds its on and off levels between letters and words instead of letting them sink towards the noise. The Audio Decoder is not changed.
- **Camera frames read in the background** — In browsers that allow it, such as Chrome on Android, the Video Decoder now reads the camera's frames in its background worker, so a busy screen loses fewer of them.
- **Camera details** — The full-screen camera view shows the frames per second actually received, with the camera's own figure, and whether the frames are read directly.

### Fixed

- **Camera exposure shown as auto** — Zoom and exposure are now sent to the camera together and only when they change, and the full-screen view follows what the camera reports, so Manual exposure is no longer shown as auto.
- **First letter decoded twice** — With the Audio or Video Decoder, the first letter of a message could appear twice, once on the line before the rest.

## [2.36.2] - 2026-12-26

### Changed

- **Smaller full-screen text** — The text size can now go below the fitted size, down to half of it and never below 12 px. The 1–10 size levels cover the wider range, so the normal size now shows a level in the middle (about 4.5 on a phone). Saved sizes look as before.
- **Tighter full-screen rows** — The tightest row spacing now gives rows 1.15 times the text size apart, with no extra gap between messages. The default spacing now shows as ×6 instead of ×3 and looks as before. Very old saved values tighter than the former minimum are now shown as saved.
- **Short landscape screens** — In full screen on a short, wide screen, such as a car display or a phone held sideways, the touch keys and the decoder scope are lower, and text that does not all fit scrolls.

### Fixed

- **Text size and row spacing on short screens** — The text size buttons were disabled, and changing the row spacing had little or no effect, when the screen left little height for the text.
- **Space lost with the on-screen keyboard** — Full screen no longer keeps the bottom margin out of the text size calculation while the keyboard is up.
- **Main screen below 560 px high** — With the touch keyer on, but hidden because it does not fit, the screen now uses the whole height, the same as with the touch keyer off. The sound button no longer touches the panel above it.

### Added

- **Help** — Troubleshooting (12.2) explains what to do when the Google Play app says "Audio output is waiting for a tap" at every start: make Chrome the default browser.

## [2.36.1] - 2026-12-26

### Fixed

- **Lesson sound examples on phones** — The examples in the Discover and Learn guides, and the tappable key and paddles, sounded distorted on some Android phones. They now use the same kind of sound output and envelope as the sidetone, with a fixed level below full scale, one sound output kept open for the whole lesson (so the phone has time to wake it), and the sidetone's inaudible keep-alive signal turned down while they play. The sidetone Test button in the guides uses the same setup.
- **Sound examples with Mic Bias Input on** — The guides no longer switch their sound examples off when Mic Bias Input is on; that input is a headset button and does not use the microphone. They are still off while the Audio Decoder is listening, and the message now says so.

## [2.36.0] - 2026-12-21

### Added

- **Emoji replacements in Send practice** (requested by a tester) — When the prompt cursor moves past a word or prosign that has an emoji mapping, the emoji shows large over the text, with a dark veil on the main screen, until the next character is keyed. The prompt and the scoring are not changed. It follows the cursor, so mistakes and gaps between letters do not matter, and it works for an e-book too.
- **Help** — Emoji Replacements (11.6) explains that emoji come from the device's fonts and how to get colourful ones on Linux (Noto Color Emoji), and describes the Send practice behaviour.

## [2.35.2] - 2026-12-21

### Fixed

- **Card switches work with the keyboard** (reported by a tester) — The on/off switch in a Settings card header (Copy Practice and the others, and the two in Screen Settings) now toggles with Space and Enter, and is announced as a switch with the card's name. Space did nothing before, because the Keyboard Keyer cancelled it when Space was a mapped key.

### Added

- **Arrow keys move between controls** — In the two menus, Settings, Presets, the Setup Wizard, the goal list, the edit windows and question dialogs, the arrow keys move focus like Tab does (Home/End jump to the first and last button). Sliders keep ←/→ as minus/plus, text boxes keep the cursor, radio groups keep their own arrows and the Settings tabs keep ←/→. Help 11.8 describes it.

## [2.35.1] - 2026-12-21

### Changed

- **Arduino sketches default to MIDI channel 1** — Both Arduino sketches (ATmega32U4 and nRF52840) and `arduino/README.md` now give every pin MIDI channel 1 by default instead of splitting the pins across channels 1 and 2, which was confusing. The channel of each pin is still configurable at the top of each sketch. Re-flash the board to get the new defaults; any MIDI input or output mapping that used channel 2 must be switched to channel 1.
- **Help** — The Outputs chapter no longer says the sketches use two MIDI channels.

## [2.35.0] - 2026-12-14

### Added

- **Paper texture in Vintage look** — Vintage look now shows an aged-paper picture behind the text instead of a flat colour, filling the screen in portrait and landscape without seams. A round picture button beside **Vintage Look** in the full-screen menu's Styling block turns the paper on or off (off = the plain cream used before). The choice is saved with your settings and included in Presets. The picture is cached for offline use.

### Changed

- **Vintage Look button** — The button now has a small typewriter icon and shares its row with the round paper switch.

## [2.34.2] - 2026-12-14

### Added

- **A note when a shortcut has nothing to do** — A Keyboard Shortcut pressed on a screen where it does not apply now shows a short note at the bottom of the screen for 2.5 seconds instead of doing nothing silently: already on the main screen or in the full screen, text size or Key / Type on the wrong screen, the touch keyer switch in the full screen or when the touch keyer is not shown, Vintage look in practice or with an e-book, Key / Type locked by practice, nothing to replay, nothing to clear.

### Fixed

- **Full screen shortcuts in Vintage look** — **Full screen** and **Full screen with Lens** now leave Vintage look and show the normal full screen, and the **Vintage look** shortcut turns Vintage look off when it is already on, so the same key toggles it.

## [2.34.1] - 2026-12-14

### Fixed

- **MIDI paddle kept sounding after release on a slower phone** (reported by a tester) — Holding a dit or dah paddle for a while and letting go could leave the paddle logically held, so the dits or dahs went on until the paddle was pressed once more, and the next press after that was ignored. Two rules added in 2.33.3 depended on message timing and turned a late or lost release into this. A MIDI note-on for a key that is still held is now taken as proof that its release was lost: the key is released at once and the press is handled as a fresh one, so a press is never swallowed and a stuck key clears on the next touch. The 10 ms re-press lockout from 2.33.3 is removed (it compared message times, which on a slow phone arrive late and in bursts, so it could swallow a real press); contact rebounds are filtered in the Arduino sketches. This replaces the 2.33.3 rule that ignored a note-on for a held note and the 10 ms rebound lockout in the app.
- **MIDI keep-alive no longer touches healthy ports** — Every 5 seconds the keep-alive re-assigned the message handler and re-opened every MIDI port, a window in which a release could be lost, wider on a slow phone. It now only reattaches a port that has lost the app's handler or is not open.

- **Mic Bias key stuck after a lost release** — A headset button press whose release was lost (a busy phone can drop or delay it) left the key logically down, and the next press was swallowed. A new press while the key is down now releases it first and counts as a fresh press.
- **Mouse keyer stuck when released outside its box** — Pressing a mouse button on the text area and releasing it outside that area or the window left the key down until the next click. The release is now also caught anywhere in the window, and losing focus releases a held button.
- **Overlapping straight keys or paddles from different inputs** — The mouse, touch, Mic Bias and external straight keys shared one key state, and the mouse and touch paddles one keyer, so holding two at once (for example touch and mouse) could attribute one release to the wrong input and leave the first one sounding. Each input now has its own state.

### Changed

- **One release routine for MIDI keys** — Note-off, a repeated note-on, the 5 second watchdog and stopping MIDI input release held keys through the same code.

## [2.34.0] - 2026-12-13

### Added

- **Keyboard Shortcuts** — A new card in Settings → Other (off by default) maps key combinations to actions that run at once, with no question: Main screen, Full screen, Full screen with Lens, Full screen Key / Type, Vintage look, Text bigger and smaller, Touch keyer Key / Paddle, Typing speed and Keyer speed faster and slower (1 WPM per press, held keys repeat), Replay last word and Clear all text. The defaults are Alt+M, X, L, K, O, ↑, ↓, P, =, −, ., ,, R and C. The list has Add, Edit, Delete and **Restore default shortcuts**; the edit popup records the combination with a **Detect shortcut** button. Shortcuts work on the main screen and in the full screen and do nothing while a dialog is open. Help section 11.8 describes them.
- **Refused combinations explain themselves** — A combination that is typed by the keyboard encoder or keyed by the Keyboard Keyer (plain or Shift letters, digits, punctuation, Space, numpad), used by the app (Escape, Enter, Tab, Backspace, Delete, F1) or expected to do something else in the browser or system (Ctrl+T/W/R…, Alt+F/E/D menus, F5, F11, F12, Windows or Command key, AltGr, Alt+Shift, which switches the keyboard language) is refused with a message that says why and where it is already used, and often suggests an Alt alternative. Duplicates and modifiers that a Keyboard Keyer mapping uses as a key are refused too. The same rules are checked when a key is pressed, so an imported file cannot take such a key.
- **A lamp in Discover** — The "What actually crosses the air?" step shows a vintage incandescent lamp that fills the space under the card and lights in time with the sound of K, to show that light can carry the same message. The example plays at 8 WPM so the flashes are easy to follow.

### Changed

- **Discover, "The silence carries meaning"** — The intro and the card now explain that a letter is a pattern of sound and silence made of dits and dahs, that a dit-long silence separates the marks inside a letter, three dits separate letters and seven separate words, and that stretching the gap inside A turns it into E T.

## [2.33.3] - 2026-12-12

### Added

- **Paddle Mode for each MIDI paddle mapping** — A MIDI input mapping in Paddle mode now has its own **Paddle Mode** (Iambic B, Iambic A, Ultimatic, Single Lever) in the Settings popup and the Setup Wizard page, like the keyboard and serial mappings. MIDI paddles used to follow a global setting that no screen could change, so they were always Iambic B. Mappings, presets and files saved before this keep working and use Iambic B. The MIDI section of the Inputs help chapter describes the new field.

### Fixed

- **Sidetone stuck on until Clear** (reported by a tester) — A repeated key-down on one input (for example a repeated MIDI note-on) left a count behind that kept the sidetone, and the vibration, flashlight and serial or MIDI output, switched on after the key was released, until Clear. The decoder no longer keeps counts: an output stays on only while an input is actually holding it, and a repeated key-down or a stray key-up on an input is ignored.
- **MIDI notes shared between devices or channels** — Held MIDI notes are now tracked by device, channel and note number. Two devices or channels sending the same note number can no longer overwrite each other and leave a key stuck, and a note-on for a note that is still held is ignored.
- **Extra dits or dahs from a worn paddle (A→R, D→K, E→I, T→M)** — The Arduino sketches (Pro Micro and nRF52840) now send a press or release only after the pin has read the same for 3 ms, keep a closed contact for at least 8 ms and an open one for at least 12 ms before it can close again, so glitches and the rebound after a release are no longer sent as presses. This suits paddle keying up to about 40 WPM; the three values are constants at the top of each sketch's debounce section. The change in 2.27.4 that sent every edge at once, with a 5 ms lockout after it, did not filter these. Press and release wait equally, so the length of what you key is unchanged and only delayed by 3 ms. Re-flash the sketches to get it; `arduino/README.md` has the new values.
- **MIDI contact rebound in the app** — A MIDI note-on for the same key within 10 ms of its note-off is ignored, using the time the message was sent, so a rebound from any MIDI device does not become a whole extra dit or dah.
- **Paddles sounded slower than their WPM on a slower computer** — The keyboard, mouse, touch, MIDI and serial paddle keyers (and the paddle demo in the Discover lesson) timed each dit, dah and gap with a timer that only started after the previous key edge, including the screen update inside it, had finished. Every such delay was added to the element, so a paddle set to 20 WPM could sound like about 17 WPM on a slow machine (a keyboard-encoder 20 WPM matched a MIDI paddle at 23 WPM), while on a fast machine they matched. The keyers now keep a fixed time grid: each element and gap is aimed at an absolute time worked out from the planned start of the element before it, so delays no longer add up and a paddle runs at its set speed whatever the machine. If the page is stalled for more than a dit the keyer starts again from that moment instead of sending elements back to back to catch up. Only how long elements and gaps last changes; which element is sent next, paddle memory, squeezing and the decoder are untouched. Text sent from the keyboard encoder, practice, replays, relay playback and the MIDI, serial and WinKeyer outputs already ran on the audio clock or in the hardware and are unchanged.
- **Extra dits or dahs from a serial key or paddle** — The serial input had the same weakness as the Arduino sketches did: its **Debounce** accepted the first change at once and then ignored the pin for that time, so a glitch, or a rebound that was still there when the lockout ended, was reported as a press. A press or release is now reported only after the signal has read the same on every poll for the Debounce time (default 5 ms); a closed contact is also kept for at least twice that time and an open one for three times that time before it can close again. Press and release wait equally, so the length of what you key is unchanged and only delayed by about the Debounce time. Saved mappings keep their Debounce value. The card's maximum speed estimate now counts the holds (400 ÷ Debounce, so 80 WPM at the default; the poll interval still limits it too), and the Debounce text in the Inputs help chapter is updated.

## [2.33.2] - 2026-12-08

### Added

- **Go to settings from a Koch result** — The hint for a longer round under a passed Koch result no longer names a Settings path. A blue **Go to settings** button on its own line opens Settings on the Copy Practice card.

### Changed

- **Koch lesson title** — "Lesson N of 40" under a Koch result is bold, so it reads as a title.
- **Clear button** — With text in only the input or only the output, the Clear button (main screen and full screen) clears it at once. The menu opens only when both have text.
- **Copy Practice card** — The group count select is labelled "Group count" for Koch content.
- **Start here** — Opening the **Start here** card now closes the "Welcome back! Koch lesson N is ready." card and the "Learn Morse code" offer that share its place, and a new "Learn Morse code" offer replaces the Koch card, so the last action shows.

### Fixed

- **Results stay while you change the round size** — Changing the group count or group size in Settings no longer clears a practice result (or its **Go to lesson** button) that is on screen.
- **First letter after an interrupted Koch help** — Pressing Enter or Start while the lesson help plays now closes it and starts the round after a 1 s pause, so the first letter is played correctly.
- **Mode select ring** — Choosing a mode by mouse or touch no longer draws the keyboard focus ring; it shows only for keyboard use.
- **Koch "Welcome back" card** — It goes when Copy practice is switched off or no longer uses Koch content.

## [2.33.1] - 2026-12-08

### Fixed

- **Discover paddle demo** — On the "Two ways to send one letter" slide the paddle picture now stays pressed for as long as a paddle is held (it used to flicker with each element) while the sound repeats. Squeezing both paddles shows the squeezed picture and works like Iambic B: dits and dahs alternate and letting go adds one more opposite element.

### Changed

- **One paddle keyer rule** — The choice of the next dit or dah (Iambic A and B, Ultimatic, Single lever) now lives in one shared helper used by the keyboard, MIDI and serial paddle keyers and the Discover demo. Keying behaves exactly as before; each keyer still has its own state and timing.

## [2.33.0] - 2026-12-07

### Added

- **Sound starts by itself** — With audio stopped, Enter, the Send button, Live typing, Start, Resume, Retry and Replay in the practice modes, the lesson help and Hear it first turn the sound on, wait until it can be heard and then play. The on-screen key, the keyboard and mouse keyers and the full-screen touch keys do the same: the press that wakes the sound is forgotten, so no silent letter is left. A "Getting the sound ready" popup waits, offers one button if the browser needs a tap, and says why when the sound cannot start; if you turned audio off with the speaker button, nothing starts by itself until you press it again (remembered on the device). It never starts with the Audio or Video Decoder on, with serial, MIDI, WinKeyer or relay output on, or when the sidetone would not play it.
- **The typing switch says what it did** — Every flip of the Send on Enter / Live switch, on the main screen and in full screen, shows a short caption beside it that goes away at the next press or key. Flipping to Live sends the text that was waiting (with the usual external-send confirmation and sound wake-up), and the caption says when it was not sent.
- **First-run experience** — A new device shows a short **Take the tour** / **I'll just play** card (the menu item is now **Start here**), a line on the empty paper that says what to type, the on-screen key beside it and a slim header. The first message sent or letter keyed, heard, offers **Learn Morse code** once and puts a phone keyboard away. The Mode list's single-entry note now offers to start learning.
- **Koch progress is kept** — **Go to lesson** and the Learn guide's **Open Copy Practice** save the lesson and the course setup at once, creating this device's profile when there is none. Coming back in another mode, a card offers **Continue lesson N**. An idle Koch lesson says "Press Enter for new symbol." or "Press Enter to begin." on the paper.
- **A faster first Koch round** — Learn starts with 3 groups of 4 characters and goes straight into the round (the guide has already played the sounds). Under 90 % the result lists what was mixed up or missed and the play button pulses as **Play again**; after a pass two fireworks go off; every Koch result shows the letters learned so far with "Lesson N of 40", and a hint suggests a longer round (nothing grows by itself). A phone keyboard is put away when a practice result appears.
- **Lesson polish** — In Discover and Learn the next button to press is green, then Next. Discover has tappable key and paddle pictures (hold a paddle to repeat, squeeze both to alternate) and a "Type your name, hear it" slide. Learn's mystery letter is new on every press, five in a row with a score, and its pace and round settings sit behind an **Adjust** pill.
- **Install button and already-installed notes** — Help 2.1 has an **Install the app** button where the browser offers it, and Help 2.1 to 2.3 say so when the app is already installed (Google Play, Home screen, desktop), to avoid installing twice.

### Changed

- **Main screen layout** — The audio button and its status text are the last row of the screen, under the touch keyer, lined up with the paper. The Live / Send on Enter switch is left of the input box and the Send / Play button right of it; with no input box that button moves to the audio row. The audio colours are muted, the attention pulse is smaller and the Send on Enter hint reads "Type more and press Enter...".
- **Try Morse card** — The four-sentence paragraph, the install pill and **Load example** are gone.
- **Bundle size warning** — The production build warns at 2.3 MB for the initial bundle.

## [2.32.0] - 2026-12-06

### Added

- **Discover Morse code** — The first Setup Wizard goal is a six-step listening tour. Hear SOS, compare how a pause changes a letter, and explore telegraph history, radio, straight keys and paddles. Finish without changing settings or continue into the learning guide.
- **Learn Morse code** — Recognise K and M by ear, compare normal and Farnsworth spacing, and see how group size and round count change practice time. Optionally open Koch Copy Practice on this device at your current lesson, or leave without applying the setup.

## [2.31.0] - 2026-12-06

### Changed

- **Main screen rearranged** — The Mode select now sits centred in the title row of the output panel, beside its "Mode:" label, and the full-screen button is at its right. The bottom row holds the audio button and its status text at the left and the Send / practice button at the right. The Send on Enter / Live switch stays at the right of the input box. The spaces above the full-screen button, between the output and the input box, and above the Send button are tighter, so the screen needs less height.
- **One "Key or Type" entry in the Mode list** — Send on Enter and Live are no longer separate entries: **Key or Type** covers both, and the switch beside the input box picks the typing function (the stored mode is unchanged). The list has no group headings; it holds Key or Type, Audio Decoder, Video Decoder, Copy practice and Send practice. Choosing Key or Type from a practice mode returns to the typing function last used.
- **Input box hints** — The hint reads "Send live as you type..." in Live and "Type and send on enter..." in Send on Enter.
- **Audio button and status colours** — The audio button is amber while audio is stopped, blue (with the standard round-button outline) while it runs, and red-tinted when stopping failed. The status text is blue while running and amber while stopped or starting. "Audio is stopped. Press [icon] to begin." uses the small crossed-out icon so it fits one line on a phone.
- **Decoders renamed** — The CW Tone Decoder is now **Audio Decoder** and the Camera Input / Camera Decoder is now **Video Decoder**, in Settings, the Mode list, the wizard, messages, Help, README and the privacy page. Stored setting names are unchanged.
- **Mode list with a single choice** — When Key or Type is the only mode switched on, the Mode select does not open its list. A note explains that more modes are switched on in Settings → Inputs (Audio Decoder, Video Decoder) and Settings → Practice (Copy Practice, Send Practice).
- **Titles in amber Special Elite** — The "Morse Code Studio" title on the main screen and the Help and Symbols Reference titles now use the Special Elite font in the logo's amber, level with the buttons beside them, with the straight-key icon moved from the Mode row to the left of each title. The main header, the full-screen toolbar, Help and Symbols Reference now share the same right-hand spacing (12px, as the full-screen round buttons), and Help and Symbols Reference have the same title bar and line as the main screen, so switching between them does not move anything.

### Added

- **Full-screen touch keyer offer in Send practice** — On a touch device with the fullscreen touch keyer off, opening the full screen in Send practice asks "Turn the full-screen touch keyer on?" (once per page session).

## [2.30.2] - 2026-12-05

### Changed

- **Full-screen font size is a 1–10 scale** — The font size in the full-screen Styling block is now a level from 1.0 to 10.0 in steps of 0.5, shown as `n/10`, instead of a ×1–×10 multiplier. Level 1 is the size that fits the screen on its own; level 10 is the largest size that fits the current screen, orientation and view, and the levels between are evenly spaced in proportion, so every step makes the text the same percentage larger and the whole range shows a difference. Hovering over the value shows the size in pixels and roughly how many characters fit across. Holding **−** or **+** still repeats and stops at the ends.
- **Larger text where fewer rows are needed** — The largest size no longer always keeps three rows visible. It keeps the rows the view needs, counting the keyed-symbols row: one for Copy practice (Listen and Blurred) and the e-book, two for Key mode, Send practice and the Copy Type-along cell, three for Type mode. It also keeps about three wide letters, and the symbols of five dashes (not in the e-book or Copy practice), on one line. On a short landscape screen with nothing at the bottom (no touch keys, prompt, scope or audio bar) the text may use the height down to a small margin. The row spacing control now has an effect at large sizes in views that need fewer rows.
- **Stored font size** — The stored `fullscreenFontSize` is still a multiplier of the fitted size (24 = ×1), so saved profiles, presets and the Teach guide keep their meaning; a size larger than fits is limited on screen and shows as level 10. The accepted range grew from 24–240 to 24–1200 (decimals allowed), so a settings file saved with a size above 240 is rejected by older versions.

## [2.30.1] - 2026-12-05

### Added

- **Manual exposure control** — With Camera Input exposure set to Manual, an **Exposure time** stepper (Settings card, the Camera Input step of the Communicate using light guide and the full-screen camera view) raises or lowers the fixed exposure in thirds of a stop from 4 ms (about 0.5 ms to 32 ms), so a picture that is black (under-exposed) or white (over-exposed) can be corrected. New setting `cameraInputExposureLevel` (-9 to +9, default 0 = the previous 4 ms).
- **Camera Decoder starts after the light guide** — When **Copy** is ticked, Apply in the Communicate using light guide switches the Mode list to Camera Decoder, exactly as choosing it there would (questions about erasing prosigns, then the browser's camera permission; the CW decoder is stopped first). The keep-screen-on question is not asked twice.

### Changed

- **Exposure options renamed** — **Fast — sharp edges** is now **Manual** and **Automatic — for a dim scene** is now **Automatic**, with the note below adjusted. The stored value stays `fast`, so saved profiles and presets still apply.
- **Full-screen camera view shows the fixed exposure** — With Manual exposure the view no longer switches the camera to automatic exposure while it is open, so it shows the real result of the fixed exposure and the exposure can be adjusted there. The small viewfinder keeps its brightening; the full-screen view does not apply it.
- **Paddle sprite keys like a hand in Iambic A and B** — A character with one odd element in the middle (Q, Y: a dit among dahs; L, F, &: a dah among dits) now holds the common paddle for the whole character and taps the other briefly across the moment the keyer looks, instead of letting go and pressing again.

### Fixed

- **Paddle sprite lagging behind the sound** — The encoder's paddle animation closes each paddle a short lead (at most 40 ms, half a dit at high speed) before its tone and queues every contact when the character is placed on the audio clock, about 200 ms ahead, so a late wake-up timer on a busy page no longer delays it (the last letter of a word used to lag behind the sound).

## [2.30.0] - 2026-12-05

### Added

- **Media Controls** — The Settings → Other card **Media Play/Pause** is now **Media Controls** and covers all four media controls: Play / Pause, Next, Previous and Stop. Each has its own drop-down list with the actions Play / Pause (what Enter or the on-screen Play/Pause button does), Replay word, Replay line, Clear session (the same as Clear → All text areas, with no question) and Do nothing. The defaults are Play / Pause for Play/Pause and Next, Replay word for Previous and Clear session for Stop. A replay behaves like the replay button on the screen shown (a press while it plays stops it; in Send practice it plays the next character).
- **Next, Previous and Stop from every source** — The keyboard media keys (`MediaTrackNext`, `MediaTrackPrevious`, `MediaStop`) and the Media Session actions (`nexttrack`, `previoustrack`, `stop`, what a Bluetooth headset or a lock-screen control arrives as) are listened to alongside Play/Pause. A key and a media session action for the same control within 400 ms count once; different controls never block each other.

### Changed

- **Mic Bias Input and Media Controls** — With both on, the Mic Bias Input still keeps the Play/Pause key (that control is ignored), while the Next, Previous and Stop media keys of a keyboard or USB device keep working. No media session or silent sound is installed then, so a headset or lock-screen control does not arrive.
- **Renamed files and Help** — The service and card files are now `media-controls.service.ts` and `media-controls-card`; Help 11.7, the contents entry and the related texts say Media Controls. The stored setting key `mediaPlayPauseEnabled` is unchanged, so saved profiles and presets still apply. Anyone who already had it on gets the new defaults for the other controls (Stop now clears the session).

## [2.29.1] - 2026-12-05

### Fixed

- **Type-along without spaces** (reported by a tester) — A learner who types no spaces between the groups was one place off after every group, so a wrong, missed or extra letter shifted or lost the typing under the challenge. Until the first space is typed, `TypedPlacer` now passes over a gap (the next character goes under the first one after it; the gap stays empty, has no colour and no weight in the score) and its re-alignment search works across gaps. Typing with spaces behaves as before.
- **Wrong letter read as a miss plus an extra** — Validate aligned the typing by longest common subsequence, which cannot tell one wrong letter from a missed letter plus an extra one, and often chose the second: the real letter showed as missed, the wrong one vanished and the rest shifted by one. `alignPractice()` now uses an edit distance (a wrong character costs 3, a missed or an extra one 2), so one wrong letter is one red character, and with the same number of mistakes the reading with more right letters wins. A learner who typed no space at all is aligned on the challenge without its gaps. In a simulation of 4 groups of 4, a single wrong letter was placed exactly right in 100 % of the runs (before: 44 % with only K and M, 76 % with a wide alphabet); a missed letter among repeated letters (such as `KKKK`) is still a guess, as before.
- **Screen before Validate matches the score** — Once the sequence has finished, the Type-along display uses the same alignment as Validate, so what is on screen before pressing Enter is what gets scored.

### Changed

- **No on-screen keyboard in full-screen Copy practice without Type-along** — The hidden typing field now has `inputmode="none"` in Copy practice with Listen or Blurred (and an e-book in those modes). It keeps focus, so Enter still starts and pauses, but a phone no longer raises its keyboard when nothing needs typing. Type-along, Send on Enter and Live are unchanged.

## [2.29.0] - 2026-12-03

### Added

- **Camera Input** — A new card in Settings → Inputs reads Morse from a blinking light that the camera sees, such as a signal lamp, a flashlight or another phone's screen. It uses the same self-learning decoder as the CW Tone Decoder (levels, speed and gaps found by itself, a squelch gate that waits for real Morse, the first letters kept) with a front end that follows how bright a small detection circle is instead of a tone. The card can only be switched on when the device has a camera; it then adds **Camera Decoder** to the Mode list under *Decoding*, and the camera opens only when you choose it there (the browser asks for permission after your click). Choose the camera, whether it is RX or TX, the size of the detection circle and the exposure, and give it a name and colour. Only one of the CW Decoder and Camera Decoder runs at a time, and neither runs in the practice modes. After a reload the decoder watches again only if the browser still holds the camera permission. Text follows the same single **Decoder output** setting as the CW Tone Decoder (this device only by default). The sidetone, vibration and flashlight follow the light live, but only while the decoder has judged it to be valid Morse, so a change in brightness alone never makes a sound. Help 7.11.
- **Camera scope and viewfinder** — The CW scope also serves the camera decoder: the same trace of what the camera sees over the last 2.5 seconds, with a small viewfinder (the picture, a crosshair and the detection circle) in place of the spectrum box, on the main screen and in full screen. Tapping the viewfinder opens a full-screen camera view for aiming: pinch or the mouse wheel zoom (the camera's own zoom where it has one, otherwise digital), steppers set the circle size and zoom, and the status shows the frame rate and exposure the camera gave. The view uses automatic exposure while it is open, so the picture is normal; the small viewfinder is brightened on screen to make up for the short exposure used for detecting.
- **Sharp edges from the camera** — The app asks the camera for 1280 × 720 at 60 frames a second and, with **Exposure: Fast** (the default, or Automatic for a dim scene), for a short fixed exposure of about 4 ms where the phone allows it, so a flash is not smeared over a picture and the camera's automatic exposure does not follow it. The frame rate limits the speed to roughly 20 WPM at 30 frames a second.
- **Flashlight Output** — A new card in Settings → Outputs flashes a light while the key is down, like the sidetone and the vibration (RX, TX or both): either the phone's **rear flashlight** (offered on phones and tablets with a camera, switched through the camera's torch) or the **whole screen** turning white (works everywhere, best in the full screen view with its black background). Only one light is used at a time. Characters that are typed, played, practised, replayed or relayed flash on the same audio-clock timeline as the sidetone, each edge placed ahead of time at the instant its sound is heard; the rear flashlight is switched a little early (**Advance**, 150 ms to start with) to make up for the camera's delay. A **Test flashlight** button shows three flashes (for the rear flashlight it is also where the camera permission is asked). The rear flashlight cannot follow reliably above about 20 WPM, and the card says so when the encoder speed is higher. Turning on whole-screen flashing asks a photosensitivity question first. The camera input ignores its own flash. Help 8.7.
- **Communicate using light** — A new goal under *More goals* in the Setup Wizard: tick **Send** (the flashlight), **Copy** (the camera) or both, then choose the light, the speed and the camera. Apply switches the routes you ticked on and the others off, and never opens the camera or flashes anything by itself. A whole-screen flash needs the photosensitivity question answered in the guide.

### Changed

- **CW detector** — `cw-detect-processor.js` has a light mode for the camera (the audio path is unchanged: its output is identical on a set of test recordings before and after). In light mode the background is the lowest brightness of the last second, so a step in brightness is followed within a second and a mark far longer than Morse ends at once; noise is measured from frame-to-frame differences, never mistaken for a signal, and the last clear levels are kept through a long silence, so the first letters of the next transmission are not lost.

## [2.28.0] - 2026-12-02

### Added

- **Start Countdown** — A new card in Settings → Practice counts down on the screen (3 to 10 seconds, with a slider and round − / + buttons) before anything starts playing, so people listening can get ready. It applies to Send on Enter (main screen and full screen), Copy practice and Send practice, including a next round, a retry and an e-book. Two options, both off by default: **Apply when resuming after a pause** counts down again when you go on after a pause, and **Apply on replay** counts down before the replay button plays (a paused replay counts down again on resume only when both are ticked). Pressing Play, Start or Enter again during the countdown skips it. The numbers show over the text on the main screen and in every full-screen view. Live mode, "Hear it first", the Koch lesson help and the audio-file Play button are not counted down. Help section 10.6 describes it.
- **Start Countdown in the guides** — The Type (Send on Enter only), Practice and Send Practice guides have a "Count down before it starts?" step from Intermediate up, and the Teach guide asks about it where the class waits for Start or Enter (3, 5 or 10 seconds, none, or an exact number for Experts), with a line in the review and in the run sheet.

### Changed

- **Koch lessons no longer count down by themselves** — The first Start of a Koch lesson still plays its new characters, and the next Start now begins the round at once. The 3-2-1 that used to follow is gone; turn on Start Countdown if you want one before every start.
- **Countdown digits have a smooth outline** — The black outline around the countdown numbers (and the Koch lesson letters) is now rounded, without the sharp spikes that stuck out of digits such as 4 and 7.

## [2.27.4] - 2026-12-01

### Added

- **Bluetooth headset buttons for Media Play/Pause** — A Bluetooth headset button does not arrive as a key; the browser reports it as a media session Pause or Play request, and only to a page that is playing media. While Media Play/Pause is on (and the Mic Bias Input off), the app now listens for those requests as well as for the media key, and loops a generated silent sound in the background (no noise, nothing sent anywhere; if the browser refuses to start it, it starts on your next tap or key press) so the browser sends the buttons to the page. The first of the key and the media session request counts when a device sends both for one press. A locked screen keeps answering the headset. When another app takes the audio (Spotify, a call), the app yields at once: it pauses its own sound, suspends its audio output (including the inaudible keep-alive signal, so the browser stops counting the app as playing and its media widget goes away), releases the silent sound and the media session so that app gets the buttons, and takes them back on your next tap or key press in the app or when you return to it. On iPhone the silent sound and the session are released as soon as the app leaves the screen (also when the page is frozen or closed), so they never hold the audio session while another app such as Spotify starts. While the app is on screen the silent sound counts as playing media, so music playing in another app may be paused when you open the app or first tap it. iPhone reports every press. On Chrome for Android the headset alternates Pause and Play and the browser drops the one that does not match what it believes the sound is doing, so the silent sound mirrors what the app is doing (playing while a practice plays, text is sent or an audio file plays, paused otherwise): a press to stop works at once and a press to start needs a second press, and the pattern no longer swaps when the app stops by itself (forcing the sound back to "playing" after each press reported only every second press, and the other strategies tried did no better overall). A wired headset or a keyboard media key reports every press. Help 11.7.

### Changed

- **Pause stops at once** — Pausing Copy practice, or a replay, now cuts the sound immediately instead of letting the sounding character finish. A character that was cut plays again from its start on Resume; a pause in the gap after a finished character goes on with the next one. This reverses the earlier rule that a pause never cuts a character in half, so a pause (and the app yielding to another app's sound) is instant. Help 10 (Copy practice).
- **Faster key response** — A serial (DSR/CTS/DCD/RI) key or paddle press is now reported at once, and the Debounce setting is a lockout after each change instead of a delay: a change is accepted on the first poll that sees it, and further changes of that signal are ignored for the debounce time. This removes about one poll interval (10 ms with the old default) from every press. Polling no longer runs change detection while nothing changes, and a new serial mapping polls every 5 ms (was 10 ms); existing mappings keep their saved value.
- **Arduino sketches** — Both MIDI interface sketches (Pro Micro and nRF52840) now send a press or release the moment it is seen and then ignore that pin for the debounce time (still 5 ms), timed with `micros()`, instead of waiting 5 ms before sending. This removes 4–5 ms of delay from every key edge. Re-flash the sketches to get it; the debounce note in `arduino/README.md` is updated.
- **Sidetone attack and release** — The sidetone for a live key now rises and falls with a 2 ms time constant instead of 5 ms (about 4–5 ms from 10 % to 90 %, still free of clicks), so the tone starts and stops a few milliseconds sooner.

## [2.27.3] - 2026-12-01

### Fixed

- **Vibration dots blurring together** (reported by a tester) — On Android, dots in characters such as S and H could feel like one fewer, because every dot was a separate vibration call and the motor's coasting filled the short gaps. A played or received character (Send on Enter, Live, practice, replay, RX) is now sent to the phone as one vibration pattern, so the phone times the gaps itself, and a stopped playback cuts a running pattern. **Enhanced haptic timing** now also shortens each pulse a little and lengthens the gap after it, keeping the dots apart without changing the character's length. For keyed input it keeps the motor pre-pulse but no longer extends the vibration past key-up, which shortened every gap. Help 8.3.

## [2.27.2] - 2026-12-01

### Changed

- **Help reorganised to follow Settings** — Install & Offline Use now comes right after the Introduction, followed by the new Setup Wizard chapter, then the Encoder before the Decoder. The Keyers chapter is merged into **Inputs**, which now lists its sections in the order of the Settings → Inputs cards. **Key & Audio Outputs** is now simply **Outputs**, also in Settings order. A new **Practice Modes** chapter holds Copy, Send and E-book practice together with Farnsworth / Wordsworth Timing and Text Blurring. **Configuration & Display** gains Screen Settings and Media Play/Pause. **Reference** now ends with Keyboard Shortcuts and, last, About and Privacy, and holds Using Morse Code Studio on iPhone. Every section was renumbered, and all Help links, the Settings "?" buttons and the Setup Wizard step links point to the new places. The Install section for iPhone links to Using Morse Code Studio on iPhone.
- **Setup Wizard chapter** — A new Help chapter explains the goals, the Novice / Intermediate / Expert levels, Review and Apply, presets and the Teach guide. This text used to sit at the top of the Inputs chapter.
- **About wording** — The About and Privacy section is reworded in plainer English and moved to the end of Help.
- **README** — Shortened to a simple, complete overview of what the app does, with a hardware table, Getting Started and browser notes; the detail stays in Help.
- **Copy practice wording** — Help no longer says Blurred and Type-along are the same mode: Blurred has no typing, Type-along blurs the text while you type.

### Fixed

- **Back button in Help and the Symbols Reference** — After you jump to a section from the contents, a link or the Help Home button, the browser Back button first returns to your previous scroll position instead of closing the dialog. An open search bar still closes first, and Back closes the dialog once there is nowhere left to return to.

## [2.27.1] - 2026-11-29

### Added

- **Replay highlight** — While a replay plays, the character that is sounding is marked with one shared yellow highlight (a yellow box and glow; inside blurred text the glyph stays blurred and only the glow shows). It works in the main-screen text and the full-screen conversation, in Copy practice (Listen, Blurred and Type-along), in an e-book (the replayed character is marked wherever it sits in the book and the view follows it, then returns to the reading position) and in Lens, which now shows each replayed character with its dots and dashes and the same glow. The replay still does not add the text again. Lesson help and Hear it first mark nothing. Help 8.3 (Replay button).

### Changed

- **Sounding character while sending** — The character that is being sent, shown first in the waiting text (the main-screen input box and the full-screen Type view), now uses the same yellow highlight instead of yellow text, so it also stands out when TX text is blurred. The old "sending" text colour is no longer used.

### Fixed

- **Typed text under the wrong characters after Validate** — In Copy practice with Type-along, correctly typed letters could be placed under later copies of the same letter once the round was scored (for example `UREU` typed for `UREUR EMURK` ended up under characters 4, 5, 7 and 9), which happens often in Koch lessons with few characters. Typing that follows the challenge now lines up under the first characters. The accuracy is unchanged.

## [2.27.0] - 2026-11-29

### Added

- **Mic Bias Input** — A new card under Settings → Inputs (after Serial Input) turns a headset button into a straight key. A wired phone headset has a button that shorts the microphone line to ground; Android reports it as the Play/Pause media key, and Chrome gives the page a key press and a key release, so the real keying time is decoded. It works in Chrome on Android with a wired headset and, tested on Ubuntu, in Chrome on a desktop with a USB sound card or headset that sends the Play/Pause media key (Windows and macOS may differ; a computer's built-in headset jack does not work). A USB sound card with a TRRS splitter cable lets you plug in an ordinary straight key with no custom hardware (described in Help 6.4). Only the direct short (0 to about 100 ohms) arrives: buttons with a resistor are taken by Android as voice assistant, volume up and volume down. It is not expected to work on iPhone or iPad (iOS). The microphone is never opened and no permission is asked. It has the usual **Used for** (RX or TX, default TX) and optional **Name** and **Colour**, can animate the Main Screen Touch Keyer (straight key mode), is one of the keys Send Practice counts (greyed out in the list while its switch is off), and is a choice in the Setup Wizard's *Key and see the text* guide for Intermediate and Expert levels. Help 6.4.
- **Media Play/Pause** — A new card under Settings → Other (off by default) makes the Play/Pause key of a headset or keyboard do what Enter or the Play/Pause button does: in Send on Enter it sends the typed text or pauses and resumes a send (with the same question about external outputs as Enter), in Live it starts or stops sending, in Copy practice it starts, pauses, resumes or goes to the next exercise, in Send practice it starts, checks or goes to the next round, and with a loaded audio file it plays or pauses. It works on the main screen and in full screen, and does nothing while a dialog is open or the CW decoder is listening. Not expected to work on iPhone or iPad (iOS). Help 6.5.
- **One key, one feature** — Mic Bias Input and Media Play/Pause use the same key, so only one can be on. Switching one on while the other is on asks whether to switch the other off, and choosing the Mic Bias Input in the Setup Wizard turns Media Play/Pause off. If both end up on (for example from a loaded preset), the Mic Bias Input has the key.

### Changed

- **Faster straight keys** — A straight key now starts the sidetone before the screen animation and the text focus change are handled, for every straight-key input. Most of a headset button's delay is the phone's own button handling, which the app cannot change.

## [2.26.3] - 2026-11-28

### Removed

- **Straight Key via Mic and Key Output via an audio channel** — Both experimental sound card features are gone. The pilot-tone mic key (a straight key read through the microphone input) and the sound card optocoupler key output did not work reliably: many sound cards, USB headset adapters and operating systems squash a steady tone, so the key was not seen, and the audio key output was never dependable either. Keys and radio keying use MIDI, the serial port or WinKeyer; the sound card plays the sidetone and feeds the CW Tone Decoder. Removed with them: their Settings cards (Inputs has nine cards and Outputs six), the detector and its Key meter on the main screen, the "Straight key via microphone" choice in Send Practice's key list, the "animate on microphone" option of the Main Screen Touch Keyer, the channel conflict warnings (only the sidetone is left on the sound card), and every mention in the Setup Wizard and the Help. Help sections 6.4, 7.1 and 8.1 and their wiring diagrams are removed, so Help chapters 7 and 8 are renumbered (7.1 is now Serial Port, 8.1 is Device Profiles). Saved profiles, presets and settings files that still hold the old settings load without trouble; the old values are ignored.

### Changed

- **Keep-alive for USB sound cards** — The setting is now called **Keep-alive** (it was Sound card keep-alive) and is **Low by default** on computers and phones alike; before, it was Normal on a computer and High on a phone. Phones need it too: many switch off their speaker amplifier after a while of silence, and Low is enough to keep it running. A device with a saved profile keeps the strength it saved. The control now also shows in the Setup Wizard's sidetone card, not only in Settings, and the Help (7.4) now says that phone speaker amplifiers sleep too.
- **One "System Default" in the audio device lists** — The device pickers (sidetone, CW Tone Decoder input) no longer list the browser's own "Default" entry next to the app's "System Default"; the app's entry shows the name of the device the browser says it is. On Android, where Chrome lists only one output, the Sidetone card now explains that Android chooses where sound goes (a plugged-in USB sound card takes all of it).

### Fixed

- **Setup Wizard sidetone test** — Test Output in the wizard's sidetone card could sound distorted, unlike the Settings card. It now plays through the same kind of audio setup as the live sidetone (48 kHz, a stereo output that is not mixed, soft rise and fall) with a little headroom so a full-scale tone cannot clip.

## [2.26.2] - 2026-11-27

### Fixed

- **USB sound card going to sleep** — Some USB sound cards, on a computer and especially on a phone, switch their amplifier off after a second or two of silence, so the first dot of the next character was weak or lost and the second one faded in. While audio runs, the app now plays an inaudible signal on both channels of every output so the card stays awake: very quiet dither noise, a 10 Hz tone below hearing and a 20 kHz tone. It fades out just before a tone sounds and returns about half a second after the last one, so it never adds to the sidetone; the sidetone, key output and pilot tone are turned down by at most 1 dB to leave it room, and the steady pilot tone gets none. A new **Sound card keep-alive** choice in the Sidetone card under Settings → Outputs sets its strength: Off, Low, Normal (the default on a computer) or High (the default on a phone or tablet, strong enough to work at about 10% phone volume, because a phone's volume setting lowers the digital signal before it reaches the card). It applies at once while audio runs, is saved with the device profile and is included in presets and settings files. Described in Help 7.5.

## [2.26.1] - 2026-11-27

### Fixed

- **Start-up on Android** (reported by a tester) — The installed app could sometimes stay on its splash screen until it was opened once in Chrome. When audio was running last time, the app opened its audio output before the first screen was drawn, which can block the page while the phone's audio hardware wakes. The output is now opened after the first frame is drawn; the sound still wakes up while the app loads, and the audio start-up and stop code cancel a start that has not run yet, so no unused audio context is left behind.

## [2.26.0] - 2026-11-24

### Added

- **Touch keyer offered for Send practice** — Choosing Send practice in the main screen's Mode list while the Main Screen Touch Keyer is off now asks "Turn the touch keyer on?", after the sidetone question when that is asked too. Profiles, presets and the Setup Wizard that land in Send practice do not ask.

### Changed

- **Full-height text area** — When no touch keyer is on the main screen (it is switched off, Copy practice is chosen, or the Try Morse guide is open) the output panel and the parchment now grow to use the whole height of the screen. They keep their normal height as a minimum, so a short screen scrolls as before.
- **On-screen keyboard** — While the keyboard is up, the main screen fits the visible part of the page: the parchment shrinks (down to 6rem) so the input box or the Send practice prompt and the Mode row stay in view, and the touch keyer, the practice notes and the Try Morse guide are hidden meanwhile. When the keyboard goes away the parchment grows back. The newest text stays in view.

## [2.25.1] - 2026-11-24

### Changed

- **Special Elite in the practice modes** — On the main screen the Copy Practice Type-along challenge and the typed text under it, the Send Practice results and keyed marks, their Accuracy and WPM lines, and the e-book (Copy and Send practice, Type-along included) are now drawn in Special Elite on the ruled lines, like the other modes, in the same dark ink. The marks keep their green, red and grey colours without a glow. The e-book has the ruled lines again; its paragraphs are separated by one ruled row and its headings are larger instead of bold, so the text stays on the lines as it scrolls. The full-screen view is unchanged.

### Fixed

- **Sidetone offered when entering practice** — Choosing a practice mode from the CW Decoder could leave the Mode on the old choice, because the list was read again after the decoder stopped; the chosen mode is now used. The question "Turn the sidetone on?" is also asked when the sidetone is on but set to play only the other direction (RX/TX), and when moving between Copy and Send practice; Yes then plays both directions.

## [2.25.0] - 2026-11-23

### Added

- **Practice tab in Settings** — A new tab between Outputs and Other holds Copy Practice, Farnsworth Timing, Send Practice and Text Blurring, moved from the Other tab. The four tabs fit on one row on a 320–360 px wide screen. The practice goals in the Setup Wizard list open on it.
- **`<SK>` asks before it clears the screen** — The first time `<SK>` is decoded in a session in Send on Enter or Live while its action is off, a question offers to enable it (Clear Screen), exactly as `<HH>` does for Clear Last Word. Text decoded meanwhile waits for the answer.

### Changed

- **Lens and Vintage Look in the Styling section** — In the full-screen menu both buttons now sit at the end of the Styling section, Lens above Vintage Look, smaller and bluish so they read as part of Styling.
- **Open cards scroll into view** — When a Settings card opens, the list scrolls so the whole card is visible, or so its header touches the top when it is taller than the view.
- **Updates card** — Settings → Other → Application Updates is now called Updates.

## [2.24.1] - 2026-11-22

### Changed

- **Vintage Look keeps the audio player** — With an audio file loaded, the playback bar (Play/Pause, seek slider and times) now stays on screen in Vintage Look, in a muted translucent grey that reads on the cream paper. The text keeps clear of it.
- **No scrollbar on the text** — The vertical scrollbar no longer pops up on the main-screen text or in the full-screen conversation (Vintage Look included) when keying reaches the end of the screen. The text still scrolls by wheel, touch and keyboard.
- **Cleaner Special Elite text** — The faint ink shadow on the main-screen text, and the glow on the practice results in the full screen, are gone with Special Elite, so the worn edges of the font show as designed.

### Fixed

- **Main-screen text on the ruled lines** — The letters drifted below the horizontal lines, a little more with every row. Every row now stays on its line.
- **Vintage Look button in the practice modes** — The full-screen menu button now looks dimmed when Vintage Look is not available (Copy and Send practice), instead of looking active and doing nothing when pressed.

## [2.24.0] - 2026-11-22

### Added

- **Special Elite font** — A fifth full-screen font, Special Elite, a worn typewriter face, bundled with the app (Apache-2.0) so it works offline. In the full screen it is drawn exactly as designed: no glow, never faux-bold, and prosigns such as `<BT>` and `<SK>` are plain, slightly larger text with no pill behind them.
- **Vintage Look** — A button at the end of the Styling section of the full-screen menu. After a confirmation it shows the text as dark ink (`#262320`) on cream paper (`#f4efe6`) in Special Elite, whatever font you chose, and hides the toolbar and every button. The touch keyer stays in place and keeps working, unseen. Esc or the browser Back button leaves it and brings back your own colours and font. Nothing is saved, and it is not offered in the practice modes.
- **`<SK>` prosign action** — Settings → Other → Prosign Actions now lists `<SK>`, off by default, with Clear Screen as its action. The Teach guide's run sheet mentions it when it is on.

### Changed

- **Font picker** — The Font choice in the full-screen menu is an open list of all five fonts, each shown in its own face, instead of a drop-down that scrolled.
- **Main screen text and paper** — Decoded text on the main screen is now in Special Elite (95 % size, slightly wider spacing) in the same ink as Vintage Look, on the same flat cream paper (the stains and age marks are gone; the grain, torn edges and the paper's drop shadow stay). The text has no shadow or glow, so the worn edges of the font show as designed, also in the practice results.

## [2.23.4] - 2026-11-22

### Changed

- **Keep screen on follows the CW Decoder** — Choosing the CW Decoder in the Mode list on a phone or tablet still asks whether to keep the screen on, and your answer is now saved at once. When the decoder stops, you are asked whether to stop keeping the screen on ("Stop keeping the screen on?"): when you pick another mode, enter a practice mode, switch the decoder off in Settings, reload into a practice mode, or the feedback guard stops it. It is not asked while a Firebase RTDB input or output is on, since the screen lock would cut it too.
- **Sidetone after the decoder** — Reloading into a practice mode with the decoder still on now also asks whether to turn the sidetone on when it is off.
- **`<HH>` is off by default** — The `<HH>` (error) prosign no longer clears the last word until you turn it on in Settings → Other → Prosign Actions. Saved profiles and presets keep what they have.
- **Offer to use `<HH>`** — The first time `<HH>` is decoded in a session in Send on Enter or Live, with prosign actions on and `<HH>` off, the app asks whether to enable it as Clear Last Word. Text that follows waits for your answer. Not asked in the practice modes or from the CW decoder.

## [2.23.3] - 2026-11-22

### Changed

- **More room on the main screen** — The CW scope is shorter (5rem, in the main screen and in full screen, with the same room taken from the text box below it), the "Audio is running" row has less padding around it, and the four speed pills (RX, TX, Keyer, Encoder) moved from the Output panel into the top bar, in the same place as in the full-screen toolbar (still hidden on narrow screens).
- **Audio file player in one row** — A round Play button (it becomes Pause while the file plays) with the slider beside it, and the elapsed time and the length under the ends of the slider. The player bar is 58px high instead of 84px, and the text above it keeps clear of the new height in the main screen and in full screen.
- **Stop is on the Load button** — While a file is loaded, the Load button in the scope shows its icon crossed by a diagonal line and stops and unloads the file (the Stop button of the player is gone).
- **Load button position** — Its right edge lines up with the round buttons on the parchment (10px from the edge), with a small even margin above and below it in the scope.
- **Scope spectrum** — The bars of the spectrum (right box) now start exactly at the bottom of the box.

## [2.23.2] - 2026-11-22

### Changed

- **Decoder output** — One setting in the CW Tone Decoder card, **Decoder output**, replaces **Audio file output** and covers text decoded from the microphone as well as from a loaded audio file (the microphone is off while a file is loaded). **This device only** (the default) keeps the text on the screen; **Full pipeline** also sends it to your switched-on WinKeyer, MIDI and Firebase RTDB outputs, and still asks first. Text decoded from the microphone no longer reaches those outputs unless you choose the full pipeline. Importing settings or a preset never turns the full pipeline on.
- **CW Tone Decoder card** — The live "Listening at…" status row is gone from the card; the scope shows it.
- **Replay button** — It is disabled, with a tooltip saying why, while an audio file is playing (pause it first) and while no output would play the replay (no sidetone, opto/key output, vibration, serial, MIDI, WinKeyer or relay output on for the Encoder's source; in Copy Practice on "This device only" and in Send Practice only the sidetone, opto/key output and vibration count). Full screen also disables Send Practice's "Hear it first" when nothing could play it.
- **"Hear it first" icon** — In Send Practice the button that plays the next character now shows a speaker with sound waves, so it is not mistaken for the replay button.
- **Audio file and Mode** — Choosing another mode, or turning the CW Decoder off, unloads the audio file and its player, like Stop. The decoded text stays on the screen.
- **Sidetone answers are saved at once** — When you answer the questions that come with the CW Decoder in the Mode list ("Mute the sidetone?" on entering, turning it back on when leaving), the sidetone setting is now saved immediately, like the Mode itself, so a restart cannot bring the decoder back with the sidetone on.
- **Back warns about unsaved settings** — Pressing Back on the main screen, where it would leave the app, now shows an "Unsaved settings" note while settings are unsaved: **Stay** keeps you in the app, and pressing Back again leaves without saving. Nothing changes when everything is saved.

### Fixed

- **Back button leaving the app** — Pressing Back in the full screen could sometimes leave the app instead of returning to the main screen. Dialog history changes (opening and closing menus, Settings, Help and popups) are now made one at a time, each after the browser has finished the one before it.
- **Confirmation buttons on desktop** — Two long buttons, such as "Resume and open Settings" and "Resume decoding", sit side by side in the confirmation dialog instead of stacking.

## [2.23.1] - 2026-11-21

### Changed

- **Audio file Load button in the scope** — The Load button now sits at the right edge of the CW scope (main screen and full screen) instead of among the round buttons. While a file is loaded the main screen drops the typing box and its switch, and the text area takes the room.

## [2.23.0] - 2026-11-21

### Added

- **CW Decoder in the Mode list** — Ticking the CW Tone Decoder card in Settings now only sets it up: it then appears in the main screen's Mode list, under *Decoding*, as **CW Decoder**. Choosing it starts listening, after the questions that used to come with the Settings switch (prosigns that erase text, muting the sidetone, keeping the screen on a phone); choosing another mode stops it, offers to turn a muted sidetone back on, and leaves it set up in Settings. The choice is saved at once. Choosing it from a practice mode returns to Send on Enter. Users who already had the decoder enabled start idle and choose it from the list once. The Load button for audio files is offered while it is chosen.
- **Send on Enter / Live switch** — A small vertical switch (a bolt at the top for Live, a paper plane at the bottom for Send on Enter) shows and changes the typing mode. On the main screen it stands to the right of the input box; in full screen it is at the top of the round buttons in Type input. The typing mode keeps working while the CW decoder listens.

### Changed

- **CW scope above the text** — On the main screen the scope sits above the output text and the typing box stays where it was; the text area is shorter by the scope's height. The scope is not drawn behind the full screen, and its status reads "Listening at 643 Hz…" or "Searching 400–1500 Hz…" on one line.
- **Settings → Inputs order** — The Main Screen Touch Keyer card now comes before the Fullscreen Touch Keyer card.
- **Shorter input placeholders** — "Type to encode…" and "Type more, press Enter to queue it…".

### Fixed

- **Hidden practice notes reappeared** — A hidden Copy practice or Send practice note came back when switching the main-screen touch keyer between the straight key and the paddles. It now comes back only when you switch mode or when what it says changes.

## [2.22.0] - 2026-11-21

### Added

- **Replay in Send on Enter and Live** — The replay button (character, word or line) is also offered in the Send on Enter and Live modes, on the main screen and in full screen, directly above the Save button. It follows the same rules as in Copy practice.
- **Unsent text in the input box** — On the main screen, the text waiting to be sent shows in the first line of the input box as it plays, as in the full screen: the sounding character in yellow, the rest in grey, each character removed once played. In Send on Enter, text typed meanwhile appears below it and joins the queue on Enter. In Live mode, typed text goes straight to the end of the send queue and leaves the box, and Backspace on an empty box takes back the last character that has not played yet.
- **Hide button on practice notes and the Try Morse guide** — The blue Copy practice and Send practice notes have a small square hide button in the top right corner; they come back whenever you switch to a mode. The Try Morse guide uses the same button instead of its Close pill.
- **Sidetone frequency slider** — Settings → Other → Sidetone has a slider with − and + buttons for the frequency, from 500 to 1000 Hz in steps of 25 Hz, like the Amplitude control.
- **New line when the CW decoder locks** — Whenever the CW Tone Decoder locks onto a signal, the decoded text starts on a new line.

### Changed

- **CW Tone Detector is now CW Tone Decoder** — Renamed in Settings, the Setup Wizard and the Help.
- **CW decoder resilience** — A strong keyed station on another pitch no longer causes the locked station's marks to be thrown away as clicks (the click test now reads the median over all search bins). The decoder does not switch to another tone while it is decoding valid Morse. While decoding, the envelope filter can narrow down to 10 Hz as the speed settles, and it goes back to the wide filter when the station ends.
- **Input box height** — In Send on Enter and Live the main-screen input box keeps a fixed two-line height whatever it holds, so it no longer changes size when text is pending.

## [2.21.2] - 2026-11-20

### Added

- **Prosign warning for microphone decoding** — The "Prosigns can erase decoded text" warning, until now shown only before playing an audio file, also appears when you switch the CW Tone Detector on (**Turn detector on** / **Not now**) and when decoding returns to the microphone after an audio file is unloaded (**Resume decoding** / **Resume and open Settings**; decoding resumes either way).
- **Prosign Actions check while the detector is on** — With the CW Tone Detector on, changing a prosign action (a prosign's checkbox, its action, or the master switch) so that it erases decoded text (Clear Last Word, Clear Line, Clear Screen) asks first: **Keep this setting** or **Undo the change**. The warnings can always be overridden.
- **Audio button and notice pulse** — Keying on the main screen while audio is stopped makes the audio button (green) and the "Audio is stopped" notice pulse for about 3 seconds, like the Resume button in Copy practice. The pulse ends when audio starts, and it does not show in full screen.
- **Try Morse: send button pulses** — After **Load example** in the Try Morse guide, the send button pulses until you send the text or close the guide.

### Changed

- **Show Prosigns on the main screen** — The setting now applies to the main-screen output as well as the full screen: `+`, `&`, `=` and `(` appear as `<AR>`, `<AS>`, `<BT>` and `<KN>`. Copy practice still shows the text as played. Only the display changes, not what is stored, saved or sent.
- **Full-screen touch keyer toggle icon** — The button's picture now matches the main screen: the straight key while paddles are active, the paddles while the straight key is active.

## [2.21.1] - 2026-11-19

### Added

- **Straight key / paddle toggle in full screen** — The fullscreen touch keyer has the same switch as the main screen: the top button of the round button stack on the right (shown in Key mode with the touch keyer on) swaps between the straight key and the paddles. Its picture shows the other choice, and the choice is saved at once.
- **Discard question for unsaved edits** — The Settings mapping editors (keyboard, MIDI input and output, serial input and output), the emoji editor and the e-book Custom text popup now ask "Discard your changes?" (Discard / Stay) when something was changed and you leave with the close button, Escape, a click outside or the browser Back button. The Cancel button still closes at once, and an untouched popup closes without asking.

### Changed

- **Paddles follow the paddle mode when the keyboard encoder keys them** — The main screen paddle picture no longer shows two independent keys when typed text is sent. A new model of Iambic A, Iambic B, Ultimatic and Single Lever (`paddle-simulation.ts`) works out how a hand would send each character, and every plan is checked against that mode's rules before it is drawn. A run of the same element keeps its paddle down; changing paddle overlaps the two with the first paddle leading by 50–140 ms (growing with the dot length); characters that alternate all the way (C, K, R, …) are a held squeeze that Iambic A releases in the last element and Iambic B one element earlier; Ultimatic keeps the old paddle down into the next element; Single Lever never presses both.
- **Reverse Paddles mirrors the encoder animation** — When Reverse Paddles is on, the keyboard encoder now moves the main screen paddles mirrored (dots on the right paddle, dashes on the left), like the picture's own touches.
- **Touch keyer waits for the settings** — The main screen touch keyer shows a centred spinner until the saved settings are loaded, so the straight key no longer flashes before the paddles (or the other way round).
- **Paddle picture sits lower** — The main screen paddles have more space between them and the output above.
- **Straight key picture** — In the pressed frame the central bar now narrows slightly from the pivot to the knob, as it tilts away from the viewer, and a piece of the cross bar that was left on the bar's left edge is gone.

### Fixed

- **Send practice used only the first key** — With several keys ticked, the first one used in a round stayed the only one decoded until the round ended. Every picked key now works at any time, and you can change between them.
- **MIDI mappings after a replug** — After unplugging and reconnecting a MIDI interface the saved device no longer matched, so each mapping had to be selected and saved again. A mapping whose device identity changed now uses the only connected MIDI device (with several devices it still needs selecting).
- **Back after discarding went too far** — Answering Discard (or any dialog that removes two browser history steps at once) could close Settings and the other dialogs behind it as well. Only the popup you were in closes now.

## [2.21.0] - 2026-11-18

### Added

- **Paddle on the main screen** (tester feedback) — The key at the bottom of the main screen can now be a pair of paddles instead of a straight key. The card is renamed **Main Screen Touch Keyer** (Settings → Inputs, below the Fullscreen Touch Keyer) and has the same choices: Touch Mode (Straight Key or Paddle), **Reverse Paddles** and **Paddle Mode** (Iambic A and B, Ultimatic, Single Lever). The picture is split exactly in the middle: the left half sends dots and the right half dashes (swapped by Reverse Paddles), and each pressed paddle swings inward. A new set of four pictures shows the paddles at rest, left pressed, right pressed and squeezed.
- **Setup Wizard** — The main screen touch keyer now appears in the same guides as the fullscreen touch keyer, with the same levels: **Key and see the text** (a new "Main screen touch keyer" choice with its own pages for mode, paddle behaviour, name and colour) and **Practice sending Morse** (touch mode on touch screens). From Intermediate level a new page picks which other inputs also move the on-screen key.
- **Straight key / paddle toggle** — A round button in the top left corner of the main screen touch keyer area switches between the straight key and the paddles. Its picture shows the other choice, and the choice is saved at once without opening Settings.
- **Animation from paddles** — "Also animate when these inputs key" (formerly "Also press down when these inputs key") follows the mode. With the paddles it offers keyboard, mouse, MIDI and serial paddles and the keyboard encoder; a dot moves the left paddle and a dash the right one, whatever Reverse Paddles is set to, and a squeeze moves both. The microphone straight key is offered only for the straight key.
- **MIDI straight keys animate the key** — A MIDI straight key can now press the main-screen key too (it could not before).

### Changed

- **New straight-key picture** — The key now has the same wood base in both states, a lever that pivots (the arm, the cross bars and the screw lean forward together when the knob goes down), a smoother and symmetrical knob, and no bright or dark specks.
- **Keys centred on the main screen** — The straight key and the paddles are centred between the text box and the bottom of the screen instead of sitting at the top of that space.
- **Send practice** — The touch key in the list of keys counts both touch keyers, and the keyer-speed advice also applies to the main-screen paddles.
- **Smaller pictures** — Both key pictures are now compressed WebP files (the straight key from 144 KB to 24 KB) and are kept for offline use.
- **Decoder calibration** — The RX and TX decoders now find the dit and dah lengths from the latest sixteen key-down times instead of a running average, and pauses no longer count towards the speed.

### Fixed

- **Decoder lost after a long press** — Holding the straight key down for a long time, or sending at a very different speed than before, could make the TX speed fall to 6 or 9 WPM and the decoder show only dits until the speed was reset by hand. Long presses and pauses are no longer learned from, and correct keying is followed again within a few characters.

## [2.20.3] - 2026-11-18

### Added

- **Find keys in Help and the Symbols Reference** — <kbd>F3</kbd> or <kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>G</kbd> opens the search bar when it is closed and otherwise goes to the next match (with <kbd>Shift</kbd>, the previous one). The find keys also work when focus has left the dialog, and the browser's own find bar stays out of the way.
- **Keyboard Shortcuts in Help** — A new section 11.6 lists the keys of the app (F1, Escape, Back, find keys, Enter, Tab); the Help introduction mentions the new find keys.

### Changed

- **Back closes the search bar first** — In Help and the Symbols Reference the browser's Back button closes an open search bar before the dialog itself.

### Fixed

- **Double space in sent text** — A typed space followed by the word-gap space no longer shows (or relays) two spaces in a row.
- **Spaces at the start of a line** — Spaces that would begin a line are no longer shown there; the stored text and the saved transcript keep them, and practice text is still shown exactly as sent.

## [2.20.2] - 2026-11-17

### Added

- **Assist button in every Send practice mode** — The round Assist button, until now offered only with an e-book, also shows in Send practice with other content (main screen and full screen). There it switches the pattern hint (the dots and dashes of the character to key) on or off for the session; the Settings option keeps its saved value until you save. The button keeps its look and shows the state with a blue symbol and rim and a firmer background while on.
- **Prosign actions in the e-book reader** — In Copy practice (Blurred and Type-along) and in Send practice, a prosign written in the book (`<AR>`, `<BT>`, ...) follows its Prosign Actions entry: a New Line or New Paragraph action starts one in the text (the erase actions are ignored, a book cannot be erased).
- **Loop and feedback warning in full screen** — The warning banner (feedback loop, or the CW detector or mic key hearing the sidetone) is now also shown across the top of the full-screen view, with its Dismiss button; before it was hidden behind it.
- **Hear it first with an e-book** — Send practice with a book now has the round "Hear the next character" button too (main screen and full screen); it plays the character you have to key next at your keyer speed, before or while you key, without starting the book.
- **Sidetone offered when entering practice** — Switching to Copy or Send practice with the sidetone off asks whether to turn it on (not asked when a saved profile loads into practice).

### Changed

- **Send practice hints use your keyer speed** — "Hear it first" and the Koch lesson help in Send practice play at the keyer WPM, plain (no Farnsworth), so they match what you key.
- **The CW detector stays off in practice** — Being in Copy or Send practice switches the CW Tone Detector off and saves that (also after a reload that lands in practice), and it cannot start there, so it never listens to the practice's own sidetone.
- **Decoded text stops at the bottom** — With the CW detector or an audio file, the last decoded row now stops just above the bottom (the touch keys, the audio player bar, or the end of the view) instead of well above it in full screen.
- **E-book text fills the full screen** — In full screen the book no longer leaves empty space at the bottom (Copy practice, or Send practice with Assist); it stops only above the touch keys.
- **Prosigns blurred in books** — In Blurred and Type-along a prosign written in the book is blurred like the rest of the text; it used to stay readable.
- **Send practice buttons on the main screen** — Hear it first sits in the corner (there is no reveal button below it), with Assist and the Koch help above it.

### Fixed

- **Two stop buttons during the Koch help** — While the lesson help plays, only the help button becomes a stop button; replay and Hear it first are disabled instead of also turning into stop buttons (main screen and full screen).
- **Console error in full screen** — The Koch help overlay no longer causes an ExpressionChangedAfterItHasBeenChecked error when the full screen opens.
- **Sidetone stuck on** — A replay now releases the sidetone when it ends, a key-down that waited for the audio to resume can no longer turn the tone on after its key-up, and the mic key and CW detector ignore the app's own lesson help sound.

## [2.20.1] - 2026-11-16

### Added

- **Keep the screen on for the CW detector (phones and tablets)** — Switching the CW Tone Detector on in Settings, or choosing it in the Decode guide, now asks whether to keep the screen on (a phone usually pauses the page and stops listening when the screen locks). It is asked only on a device whose main pointer is touch and cannot hover, when the browser supports the Wake Lock API and Keep screen on is off. In the Decode guide it is a new step after the sound source whose Apply turns Keep screen on on. Never shown on a desktop (`isMobileDevice()` in `settings-common.ts`).

### Changed

- **The CW detector leaves practice modes** — Switching the CW Tone Detector on in live Settings while Copy or Send practice is on returns the main screen to Send on Enter, because the scope does not show in a practice mode. The Decode guide already asked about this.
- **Microphone on the audio button** — While the CW Tone Detector is on, the main audio button and the "Audio is stopped. Press … below to begin." hint show a microphone (crossed out while stopped) instead of a speaker.
- **Larger spinner on the audio button** — The spinner shown while audio starts is centred and fills more of the round button.

### Fixed

- **First letter lost or misread by the CW detector** — When the tone lock was still settling, the first long mark of the first letter could be missed (a recording starting with CQ read as "ER"). The replay at the opening now ignores a stray blip before the station, takes marks the live pass missed, and judges the opening at the speed its own marks fit instead of a wrong start speed; the replay's marks become the speed history.
- **Fast Morse from a slow start speed** — With RX start speed 12 WPM nothing was decoded at 40 WPM, because tones under 0.4 of the guessed dit were dropped before the speed could be learned. While no station is being decoded, any clean tone longer than about 19 ms now counts.
- **Long runs of dits closed the gate** — Text such as "THIS IS" (14 dits after the T) was treated as noise from the 10th dit and the gate closed in the middle of a letter. The limit is now 24 dits in a row.

## [2.20.0] - 2026-11-16

### Added

- **Replay asks what to repeat** — The round replay button (main screen and full screen, wherever it is offered) now opens a small **Replay last:** menu with **Character**, **Word** (**Group** for random characters and Koch, **Callsign** for callsigns) and **Line**, instead of always replaying the last line. A choice that would sound the same as a shorter one is left out, and when only Character is left the button plays it at once. In Copy practice paused in the middle of a word or group the choices are **<unit> so far** (only the unfinished one) and **Last 2 <units>** (the full one before it, then the unfinished one). A prosign counts as one character. Send practice's button is unchanged (it plays the next character).
- **E-book Copy practice can be blurred or typed along** — A book now has its own **Feedback** choice (Settings and the Practice guide; the stored choice for other content is kept apart): **Listen only** (the default), **Blurred** and **Type-along**. The whole text stays on the page in the two colours (played and unplayed). In Blurred and Type-along it is blurred and the eye button shows only what has played, never the text to come; the replay button works as in other practice. In Type-along what you type appears under the character it belongs to, one row of typing under each row of the book, wrapping together, in the letter case of the book; the typing is placed under the next free characters and only moves when your last few characters fit another place exactly (a skipped character leaves a gap, extra characters are dropped once you are back in step), and what you type before it has played shows grey. Holding the eye button colours the played text right, wrong or missed; when the book ends the play button becomes a check button, and pressing it shows the accuracy. Clicking the text no longer jumps ahead in Type-along, and several spaces in a row count as one.
- **Prosigns in book text** — A prosign written between angle brackets in a book or Custom text (`<AR>`, `<SK>`, `<BT>`, `<KN>`, `<AS>`, `<BK>`, `<KA>`, `<SOS>`, `<HH>`) is played as one continuous sign instead of its letters; in Send practice the prompt shows it as one item and any key with the same dots and dashes is accepted. In Copy practice it is not typed, not scored and never blurred.
- **Typed text under the challenge in Type-along** — In ordinary Copy practice the challenge is drawn with what you typed under each character, on the main screen and in full screen, wrapping together, and it stays under the coloured result after Validate. While it plays, the eye button colours the characters heard so far.
- **Resume exactly where you stopped** — The place in a book now includes how far into the paragraph you were, so reloading continues at that character, not at the start of the paragraph.

### Changed

- **No input box in Copy practice (main screen)** — The answer is typed straight into the text (Type-along) and the box's room goes to the text; the full screen and the main screen always show one answer. A click anywhere that is not a control, or the first letter typed anywhere, sends the typing to the answer.
- **Pause finishes the sounding character** — Pausing Copy practice, or a replay, lets the character that is sounding finish, and Resume goes on with the next one (it used to cut the character and play it again).
- **One-line Copy practice hint** — "Your e-book: copy on paper or in your head while the text stays visible." instead of two lines.
- **Looser full-screen lines** — The base line spacing of the full screen is larger (the ×1 to ×10 buttons still step from it).

### Fixed

- **Typed answer out of step between screens** — Typing the answer on the main screen and in full screen could overwrite each other; both now follow one answer.

## [2.19.0] - 2026-11-15

### Added

- **Decode an audio file** — A round **Load** button (a page with a sound wave) in the output corner of the main screen and of the full-screen view (above the Save button, or above Replay and Reveal while text blur is on; first in the full-screen button stack, above the touch keys) opens an audio file. The file dialog's filter is built from what the browser says it can play (`canPlayType()`: MP3, M4A/AAC, Ogg Vorbis/Opus, WebM, WAV, FLAC, AIFF); a file the browser cannot play is reported by name with the supported formats. After loading, a semi-transparent player replaces the button: a bar along the bottom of the output area, from its left edge to the round buttons, with **Play**, **Pause** and **Stop** together in the middle and a seek slider below them across the whole width (with the time played and the length), paused until Play is pressed. While a file is loaded the text scrolls smoothly and stays a row above the bar (main screen and full screen). The browser streams the file from disk through an `<audio>` element on a blob URL, so large files work and nothing is cached or saved. Its sound is heard on the system default output while the unchanged CW tone detector decodes it (`CwInputService.startFile()`), and the text appears as if it came from the microphone, in the detector's source, name and colour; the CW scope shows. The microphone detector and the mic key are off while a file is loaded; **Stop** unloads the file, keeps the text, and brings the microphone back. A jump with the slider starts the detector over. There is no sidetone or vibration for a file. Not offered in Copy Practice, Send Practice or the e-book (starting one unloads the file), and shown only while the CW Tone Detector is switched on (a loaded file keeps playing if the detector is switched off, until Stop); in Lens only an already loaded file shows its player. Help (6.1) and the privacy policy describe it.
- **Audio file output** — New setting in the CW Tone Detector card (live Settings only, `cwFilePipeline`): *This device only* (default) keeps text decoded from a file on the screen and off WinKeyer, MIDI and Firebase RTDB; *Full pipeline* sends it to the outputs that are switched on, as for the microphone. Choosing the full pipeline asks first, and each load while it is chosen asks again and names the outputs. Importing settings or a preset never turns it on.
- **Save names the file after the recording** — While the text of an audio file is on screen, Save proposes `<audio file name>-decoded.txt`.
- **Warning before a recording can erase text** — If a prosign action is set to Clear Last Word, Clear Line or Clear Screen, the first Play of a loaded file asks first, naming the prosigns, because the recording could contain them and erase decoded text (from the screen and from what Save keeps). *Play anyway* goes on; *Change in Settings* (also Back) opens Settings on the Prosign Actions card instead.

### Changed

- **`<AR>` clears nothing by default** — The default action of the `<AR>` prosign is now New Paragraph (it was Clear Screen), for first runs and after Reset Settings; saved profiles and presets keep what they have. Help (8.7) now lists the right defaults for `<AR>` and `<BK>` (both New Paragraph), and the Teach wizard's run sheet describes each signal by its actual action.
- **Wider tone search** — The CW tone detector, for the microphone and for recordings alike, now searches for the tone between 400 and 1500 Hz (it was 400–900 Hz), so higher CW pitches are found; a test recording keyed at 1027 Hz could not be decoded before. `SEARCH_HI` in `cw-detect-processor.js` and `SEARCH_HI_HZ` in `cw-input.service.ts` hold the top of the range; the status line, the scope, the settings card, the Setup Wizard and Help state the new range.
- **Full-screen button stack** — The stack is right-aligned so the wider player fits above the round buttons.

## [2.18.0] - 2026-11-15

### Added

- **Save the on-screen text to a file** — A round floppy-disk **Save** button sits in the output corner of the main screen and in the full-screen view (above the touch keys when they are shown). It saves everything since the last Clear, not only the newest 5000 characters the screen shows: the same text as on screen, with a new line when the source (RX/TX) or the name changes and `[Name]` before named lines (colours are not saved). In Chrome, Edge and Opera on a computer a save dialog lets you pick the name and folder (default `morse-YYYY-MM-DD-HHMMSS.txt`); other browsers download the file. Save is not offered in Copy Practice, Send Practice, the e-book, Lens or while text blur is on, and is disabled when there is no text. Help (2.5) and the README describe it.
- **Warning before text is lost** — The app keeps up to 432,000 characters (48 hours at 25 WPM, 6 characters per word). At 90 % a dialog says that the oldest text will start to be lost and offers to save it; it appears once and re-arms after Clear.

### Changed

- **Display buffers keep all their text** — Each buffer stores its text as runs of one source instead of one object per character, and builds the screen from the newest 5000 characters, so the screen looks and scrolls as before. Prosign erase actions now work on the full text.
- **Decoder history is bounded** — `taggedOutput` keeps only the newest 1000 entries (consumers read new entries through `taggedSince()` and a running count), and the never-read `decodedText` signal was removed. Nothing visible changes.

## [2.17.4] - 2026-11-15

### Changed

- **Resume is pointed out after a replay** — In Copy Practice, when you pause and replay what has been played, the practice stops at the paused place and waits. The play button (main screen and full screen) now turns bright green and pulses until you press it (or press Enter), so it is clear that it has to be pressed to go on. With reduced motion it stays highlighted without pulsing. Help (Copy Practice controls) mentions it.

### Fixed

- **Typing while paused in full screen** — In Copy Practice with Type-along or Koch, the full-screen view ignored typed characters while the practice was paused; the main screen's box accepted them. The full-screen view now accepts them too.

## [2.17.3] - 2026-11-15

### Added

- **"Waiting for sound wake up..." status** — A phone that has been idle or locked can report audio as running a second or more before sound can be heard. The status line now stays amber with "Waiting for sound wake up..." and turns green "Audio is running." only once every output's clock is really advancing (0.2 s), so the message means you can key and hear it. It also shows again when you return to the app after the phone was locked.

### Changed

- **Earlier audio start-up** — When audio was running last time (and not on iPhone), the app opens an output on the default sound output as the very first thing, before the app itself loads (`audio-primer.ts`), so the phone starts waking its audio hardware while the app loads. The output service reuses that output when the default device is used and closes it otherwise. Sidetone and key output still follow their settings.
- **Help** — The Troubleshooting entry for a phone that says audio is running but is silent describes the new status.

## [2.17.2] - 2026-11-14

### Added

- **Search in the Symbols Reference** — A lens button left of the close button (or Ctrl/Cmd+F) opens the same floating search bar as Help: every match is highlighted, the bar shows which one you are on, and the arrow buttons or Enter / Shift+Enter move between matches. Escape closes the bar first. Dot-dash patterns can be searched too.
- **F1 opens Help** — F1 opens Help from the main screen, full screen, Settings and the other dialogs, instead of the browser's own help page. A key mapped to F1 in the keyboard keyer keeps keying and does not open Help.
- **Delete saved data on reset** — A new box in the Reset Settings dialog, not ticked by default: **Also delete saved device profiles, presets and remembered choices from this device (including relay channel secrets)**. It deletes every saved device profile, all saved presets, the remembered wizard level and Teach answers, the "What's new" and Try Morse hint memory, and the audio autostart flag. Together with the e-book box, nothing the user did stays in this browser except the app itself. The device then looks new until Save is pressed.

### Changed

- **Shared search code** — Help and the Symbols Reference now use one search implementation (`components/document-search.ts`). Help's search behaves as before.
- **Symbols Reference close button** — It now follows the visual viewport like Help's, so it stays level with the search bar while a phone keyboard is open.
- **Help** — The introduction mentions F1 and the Symbols Reference search.
- **Reset Settings dialog** — The e-book box now reads "Also clear stored e-book data (the remembered book, reading places, and the names and addresses of books you opened)". The dialog can show several checkboxes (`ConfirmDialogComponent` takes a `checkboxes` list).

## [2.17.1] - 2026-11-14

### Added

- **What's new list** — The **What's new** button in Settings → Other → Application Updates now opens a Presets-style popup with the last 10 versions that changed something a user can notice, newest first, each with its version, date and a short note (`VERSION_HISTORY` in `version.ts`; the installed version is always first). The dialog shown once after an update is unchanged.
- **Clear e-book data on reset** — When a book is open or anything about one is stored on this device, the Reset Settings dialog shows a ticked **Also clear stored e-book data** box before "This cannot be undone." Reset then also closes the open book and deletes the remembered address or kept file copy (and its IndexedDB database) and every remembered reading place.

### Changed

- **Privacy policy and Help** — They mention the reset option and the new What's new list.

## [2.17.0] - 2026-11-14

### Added

- **Custom text for e-book practice** — A **Custom text** button beside **Choose file** opens an editor (sized like Presets) to type or paste your own text, for example a net script or a name. It is kept on this device like a chosen file, reopens by itself, remembers your place and can be edited again.
- **E-book steps in the Practice receiving and sending guides** — With E-book as the content, the scoring, rounds, checking and pattern hint pages give way to a **Which book or text?** page (choose a file, Custom text or a web address, loaded at once) and Apply opens the full screen. The Send guide also asks **Show how to key it?** (on by default for Novice).
- **Assist for e-book Send practice** — A round button above the contents button shows the next characters of the book in a bar above the text, with the dots and dashes of the next one. Click a word to choose where to start, then switch Assist on or off as you like. The choice is saved at once with the device profile.
- **Key your own name in the Teach wizard** — A new scenario under "Show first-timers what Morse is" has each person key a name you type, one letter at a time, with Assist on. "Your own text, such as names" is also an exercise choice in "Check what people can do".
- **Touch keyer in the keying guides** — On a touch screen, "Practice sending Morse" switches the fullscreen touch keyer on and counts it as a Send practice key: as a straight key for Novice, and Intermediate and Expert are asked whether it is a straight key or a paddle. "Key and see the text" offers the touch keyer ticked.

### Changed

- **Full-screen Send practice colours** — Characters you key correctly keep your TX colour; only a mistake turns red.
- **E-book reader start** — The text starts one row below the top and only scrolls once the expected character passes the middle.
- **Practice wording** — The "no playable text" message no longer says "in this file".

## [2.16.1] - 2026-11-14

### Added

- **Reload an e-book** — When a book was loaded from a web address, a round reload button above the contents button (main screen and full screen) fetches the address again and carries on at the same place without asking. A failed fetch leaves the loaded book as it is, and a playing Copy practice is paused first.
- **Queue typed text in full screen** — In full-screen Type with Send on Enter, text typed while a message is sending now waits as a new message and is added to the end of the queue, after a space, when you press Enter, as on the main screen. Live mode is unchanged.
- **Loaded book in Settings** — The E-book card shows the loaded book above the address box, with a round red × button to remove it, and the address box keeps showing the loaded address.

### Changed

- **Clear and Start Audio buttons** — Clear now sits in the main header beside the menu button, and Start Audio moved to the bottom right of the typing area. Clear stays visible, dimmed, while an e-book is read (also in full screen). The audio button now shows its state: a crossed-out speaker in the neutral round-button look while audio is stopped, and a speaker with waves and a subtle green ring while it runs (no more red button during normal use). Text waiting in the full-screen Type draft counts as content for Clear.
- **Mode select** — Changing the Mode on the main screen is saved to this device's profile at once, without a visit to Settings.
- **E-book colours** — The reader now follows the full-screen colours: text still to come uses the RX colour and played text the TX colour (before, the reader ignored the colours it was given). The default full-screen RX and TX colours are now turquoise (`#40e0d0`) and gold (`#ffd700`).
- **Settings look** — Drop-down selects and text and number boxes in Settings cards, the mapping and emoji popups, the preset name box and the Setup Wizard are rounded pills with the same height and colours as the main screen's Mode select. Colour pickers are round glossy spheres in the chosen colour, the "Sample" word is gone, "Color" is spelled "Colour", and the hint lines under Name and Colour are removed. Every empty name box says "e.g. callsign (optional)".
- **Kebab menus** — They measure their height from the full viewport, so they are not cut short when opened while a phone keyboard is up.
- **Help** — Updated for the new button positions, the e-book reload button and typing in full screen.

## [2.16.0] - 2026-11-13

### Added

- **E-book practice** — Copy Practice and Send Practice have a new **E-book** content choice. Load a text (`.txt`), Markdown (`.md`), web page (`.html`) or EPUB (`.epub`) file and read it in the output area, on the main screen and in full screen, while you listen to it (Copy) or key it (Send). The text keeps its letter case, paragraphs, headings and lists; played characters turn another colour and grow slightly in place without the text moving, the current character is highlighted, and the view scrolls smoothly with your place near the middle. Anything Morse has no code for is skipped silently (accented letters are sent as the plain letter), and nothing is shown as dots and dashes. Copy plays the book from where you stopped and pauses like someone reading aloud: a little after a comma, semicolon or full stop, longer at the end of a list item, paragraph, heading or chapter, following the encoder speed and Farnsworth. In Send practice the next character is highlighted and moves on only when you key it right; spaces are never keyed. There are no rounds or scores. Click or tap a word to start from there (not while the book plays, and in Send not when the mouse keyer is one of your keys). The Text Blur setting does not apply to a book.
- **Book dialog** — A round contents button over the reader opens a dialog with your page (about 1,500 characters, so the number is the same on every screen), a slider and number box to jump to another page, **Start over**, and for an EPUB a **Chapters** list. A jump lands at the start of a paragraph and is quick even in a very long book, because a text file is read straight from the right place instead of from the start.
- **Load from a web address** — Type an address in the E-book card and press Load. The address is fetched by your browser straight from that site (nothing goes through our servers); many sites do not allow that, and the message then tells you to download the file and load it from your device. EPUBs from an address are downloaded whole (up to 100 MB).
- **Resume** — The place you reach in a book is remembered for each file or address, about every two seconds while you read, in this browser only (never the book itself). Loading the same book again asks whether to Resume or start over; Resume closes Settings and takes you back to the practice you loaded it from.
- **EPUB** — EPUB files open one chapter at a time in reading order, with chapter titles from the table of contents. Protected (DRM) EPUBs and files that are not EPUBs give a plain message.
- **Help 3.7** — A new Help section explains E-book practice, with use cases for each format and a tip on getting free EPUB books from Project Gutenberg.

### Changed

- **Exact timing for everything the encoder plays** — Typed text (Send on Enter and Live), all Copy Practice, "Hear it first", replays and relayed (RTDB) playback now place dots, dashes and gaps on the audio clock ahead of time, instead of waiting with timers between elements. A dit-dit such as "I" no longer sounds like two separate dits when the page is busy. The sidetone and the opto output follow the audio clock exactly; each serial DTR/RTS edge fires from a timer aimed at its own absolute time, so a late timer can no longer push the next edges later; MIDI output places every note-on and note-off with Web MIDI timestamps, so dits, dahs and gaps reach the device at exact times (from the encoder's timeline for typed and practice text, and one after another for characters that arrive from other inputs); WinKeyer and the relay are handed each character as it starts. Pause and Resume still replay the interrupted character in full (and do not send it twice), and Stop releases a serial pin that is asserted. The first sound after typing starts about 20 ms later than before. On a break-in or Stop, MIDI notes already handed to the driver (at most the element in hand and 40 ms) still finish and release.
- **Pill buttons** — Text pill buttons everywhere (dialogs, Settings cards, the floating Back-to-top pills in Help and the Symbols reference) now have the same height as the pills in the kebab menus, also on touch screens. Round buttons are unchanged.
- **Markdown and text files** — HTML entities such as `&nbsp;`, `&amp;` and `&#233;` are turned into their characters instead of being read out.
- **Privacy policy** — It now covers E-book practice: files stay on your device, a typed web address is fetched by your browser from that site, and only the place in a book is saved.

## [2.15.4] - 2026-11-13

### Added

- **Search in Help** — A lens button left of the Help close button (or Ctrl/Cmd+F) opens a floating search bar that stays over the text until you close it. It highlights every match, marks the current one, shows its position (for example 3/48), and has previous and next buttons (Enter and Shift+Enter also work). Escape closes the search first, then Help.
- **Speaker icon in the stopped-audio message** — The main screen now says "Audio is stopped. Press 🔈 above to begin." with a small speaker icon, so it is clear which button starts audio.

### Changed

- **Fullscreen Touch Keyer** (tester feedback) — The Touch Keyer card, its wizard steps, the review labels and Help 4.3 are renamed to "Fullscreen Touch Keyer", and Help states plainly that it works only in the full-screen view, not on the main screen.
- **Help title** — It now reads just "Morse Code Studio"; the version is in Settings → Other → App Updates.
- **Practice words** — Copy Practice no longer uses sexual, vulgar, violent or religious words.

### Fixed

- **Silence after a reload on a phone** — When audio restarted by itself after the app was reopened, the first tap or key press now resumes it straight away instead of waiting for the retry timer or the paused-audio notice.

## [2.15.3] - 2026-11-12

### Added

- **Koch lesson help** — In Koch practice (Copy and Send, main screen and full screen) a round **?** button above the replay button plays the characters the lesson introduces (K and M in lesson 1, one new character after that) and shows each with its dots and dashes in a see-through panel over the output area. The sound stays on this device. The first Start of each lesson in a session plays it by itself; your next Start shows a 3, 2, 1 countdown and then the round begins. It also works while a lesson is paused.
- **Replay a paused send** — Pausing a send or a Copy Practice round and pressing replay now plays what has already played, and the paused input stays paused until you resume it.
- **Enter while sending** — In Send on Enter mode, Enter with new text in the input box adds it to the end of the message being sent, and Enter in an empty box pauses and resumes. In the full-screen Type mode Enter pauses and resumes too.

### Fixed

- **No sound for the first seconds on a phone** — After the app had been idle, the status could say audio was running while the first dots and dashes were silent. Tones now wait until the audio has really resumed, "Starting audio…" stays until the output runs, and on a touch screen "Audio output is waiting for a tap" with a **Resume audio** button appears if it stays paused.
- **Help links** — Links in Help were dark blue on the dark background; they are now light blue, and the last line (GitHub and licence) is a little larger.
- **Go to lesson in Send practice** — The next lesson's introduction plays first, then Start begins the round.

## [2.15.2] - 2026-11-12

### Fixed

- **CW Tone Detector keeps the start of a transmission** — With a weak signal or background noise, the first letters of a transmission were often lost or wrong (HELLO came out as EELLO, SLO or LO). Once it recognises Morse, the detector now goes back over the last few seconds of audio using the tone, speed and levels it has just learned, and recovers the opening. It uses the recovered start only if it agrees with what was already heard. Noise is still ignored.

## [2.15.1] - 2026-11-11

### Added

- **Morse squelch for the CW Tone Detector** — Noise no longer prints random E's and T's or drives the speed up to 60 WPM. The detector holds the text back until it hears real Morse (dits and dahs of one speed in the right proportions, with proper gaps, each a clean tone at the locked frequency), then shows the held letters at once, so the start of a transmission is kept. A short reply such as TU or R is enough; a lone E or T may be dropped. It closes again when the Morse stops or turns into noise. The status line shows "Listening for Morse…" while it waits, and the scope's key marks are grey for the held-back part.

### Fixed

- **No noise decoding after a transmission** — When the station stopped and the radio turned the noise up, the detector could stay "Locked" and print random letters while its speed and pitch wandered. It now opens only when the marks share one pitch and a steady speed, and a letter whose timing drags the speed away is dropped, so the noise after a transmission stays silent.
- **First T of a word no longer lost** — A word starting with two single-element letters (such as "TE" in TEST) lost its first letter.
- **CW detector after a reload** — After a page reload or a browser restart the detector (and the pilot-tone mic key) did not start with audio at all, because audio started before this device's saved settings were loaded; it now starts as soon as they are. When audio restarted by itself after a page reload or a browser restart, the browser kept the detector paused until something on the page was clicked. In Chrome, Edge and other Chromium browsers (Android included) the detector now runs outside the browser's audio engine and listens straight away. In other browsers the status line says "Audio input is waiting for a click" with a **Resume audio** button, the scope says "Click or tap anywhere to start the CW detector", and any click, tap or key press resumes it. The detector's code is also kept in memory once the app has loaded, so it can be started even if the connection to the server is lost.
- **Slower Morse after fast Morse** — After a fast station, a slower one was often ignored or garbled at first (H read as TTTT), because it was measured at the old speed. The detector now also measures each new burst at its own speed, keeps the last speed while it is only hearing noise, and keeps decoding a station through brief level dips.
- **Audio inputs start without the server** — The CW detector and the pilot-tone mic key are kept in memory from the moment the app loads, so starting audio no longer fails when the connection to the server has gone.

### Changed

- **Sidetone prompt when the detector is switched off** — Switching the CW Tone Detector off while the sidetone is off now asks whether to turn the sidetone back on.
- **Nearby stations ignored** — The detector's filter is narrower, and while it decodes, another station a little off the frequency can no longer pull it away. Stations about 35 Hz or more away are kept out, and decoding in noise and fading is more accurate.

## [2.15.0] - 2026-11-10

### Added

- **Self-tuning CW tone detector** — The CW Tone Detector was rebuilt for a phone or microphone placed next to a radio. It finds the tone between 400 and 900 Hz and locks onto it, follows the speed (about 15–40 WPM), sets its own gain for loud and weak signals, learns the key-down and key-up levels from the noise and the signal, ignores short noise spikes and follows fading. Letters and word gaps are decided from the measured speed, so decoded text now has proper spaces, and it appears less than half a second behind the sound. The first letter heard while it locks is kept.
- **Live CW scope** — While the detector is on, the main-screen input box area (and the same place in the full screen) shows a scope of the received tone with the detection window highlighted and the key-down and key-up levels drawn as lines that move as they adjust, plus a status line ("Searching" or "Locked" with tone and speed).
- **Input Channel: Both** — The detector can listen to the left channel, the right channel or both mixed (the new default, suited to phone microphones and mono sources).
- **Sidetone prompt** — Switching the detector on while the sidetone plays that source asks whether to mute the sidetone, so the detector does not hear its own tone.

### Changed

- **Simpler CW Tone Detector card** — Only the input device and channel are left. Auto-tune, tone frequency, bandwidth, Auto Threshold, manual threshold and debounce were removed because the detector sets all of them itself. Changing the device or channel while it runs restarts it. The Decode guide's page is now "Where the sound comes from".
- **Level bar removed** — The CW level bar above the input box and in the full-screen toolbar was replaced by the scope.

### Fixed

- **No false "feedback loop" warning** — A station repeating its call or you keying "CQ CQ CQ" no longer triggers the loop warning. Only an echo that comes back through a different input (for example keyed text heard again by the CW detector) counts.

## [2.14.2] - 2026-11-08

### Changed

- **Teach guide: simpler speed and pause choices** — The speed, key speed and pause questions list plain speeds ("About one word every 8 seconds") without "Recommended" or "A little slower" prefixes. The pre-selected choice is the recommended one. Each speed appears once, from slowest to fastest, and the pause choices run from the longest pause to none. When the 5 words per minute floor leaves too few choices, a "Slightly longer pauses" choice fills the gap.
- **Teach guide: exact speeds on the same card** — At Expert level, "An exact speed?" and "An exact overall speed?" are no longer separate steps. They are a last choice on the speed and pause questions, with a number box that opens pre-filled with the recommended value, and a line below explaining what it means.
- **Teach guide: one choice, one entry** — Checking, typing, practice content and round length list each choice once (the recommended one is pre-selected) instead of repeating it under "Recommended: …".
- **Texts match the audience** — The run sheet, review summary and approach descriptions now name the group the teacher chose ("the children", "the adults", "the operators") or say "everyone" and "people", instead of always saying children, class, students or learners. "Class" activities became "group" activities.

## [2.14.1] - 2026-11-07

### Added

- **Symbols shown with the sound while typing and receiving** — In Type mode (main screen and full screen), the dots and dashes of each character now appear as it plays, in step with the tones, like keyed symbols do. This also works for characters received over RTDB. In the full screen, Type mode has a row below the text for them (keyed symbols use it too). They stay hidden in practice modes and for a blurred direction until you reveal the text.

### Fixed

- **Lens sessions no longer ask for a celebration or reward** — The Teach guide's Lens sessions skip the celebration and reward questions, because these only show in the full-screen conversation and would switch the session out of Lens. Applying a Lens session, including "Run Lens from your phone", always opens Lens.

## [2.14.0] - 2026-11-07

### Added

- **Teach guide: run from your phone** — Three Expert sessions use the teacher's phone as the only device on the internet: run Lens from your phone, dictate from your phone while the learners write down what they hear, and send challenges from your phone while the class answers on local keys (their answers also show on the phone). The guide sets this computer up to receive (what arrives counts as RX and plays at the speed set in the guide) and, for the challenges, to send the students' keys back as TX. The run sheet lists the settings to make on the phone and how RX and TX line up.
- **Several rewards at once** — Reward questions in the Teach guide are now checkboxes: tick as many rewards as you like, plus your own word and reward. Quiz-style sessions need at least one, and two rewards cannot use the same word.
- **Keyed SOS demo** — The SOS session now centres on keying `...---...` yourself (with the key choices of the other keyed sessions), lets the children try it, and keeps typing `<SOS>` as the alternative. The run sheet asks the class what it means before the 🆘 appears.
- **Dots and dashes as shapes** — The symbols being keyed on the main screen and in the full-screen conversation are drawn as small round dots and short bars on one line instead of the characters `.` and `-`.

### Changed

- **Pictures stay off unless wanted** — When a Teach session needs reward or celebration pictures while emoji replacements are switched off, only those pictures are switched on and your other pictures stay off. If pictures were already on, nothing else changes.
- **Names demo** — "Spell names in Morse" now shows the whole name in the conversation and plays it when you press Enter, instead of one letter at a time in Lens.
- **Teach guide remembers the audience** — Like the level, the audience you chose is remembered for the next time you open the Teach guide.
- **Applying a guide and resetting settings clear the screen** — Applying any Setup Wizard guide, or resetting settings to defaults, now also clears the input box, the output and the full-screen conversation.
- **Review page order** — "Save as preset without applying" and the note that Apply does not save the device profile sit right below "What this setup will do", so you no longer scroll to the bottom to find them.
- **Practice results in full screen** — The Copy and Send practice summary, briefing and accuracy lines use a fixed readable size instead of the large conversation font, so they always fit.

### Fixed

- **Lens blank after a guide's Apply** — Lens now records characters whenever it is on, also when a guide, preset or Revert switches it on while the full screen is already open.

## [2.13.0] - 2026-11-07

### Added

- **Teach or demonstrate Morse guide** — The Teach goal in the Setup Wizard is rebuilt from scratch. You say how comfortable you are, who the session is for (children, teenagers, adults or the public, people who know some Morse, experienced operators) and what you want to do, then answer only the few questions that session needs. There are 16 ready-made sessions in six groups: show first-timers what Morse is, show how it is sent, show how it is copied, check what learners can do, run a class activity (a conversation or a quiz with a key for each student, or students joining from their own devices) and let people take turns at a fair or in class. What is offered grows with your level and always suits the audience, and the guide opens the full screen for you. The result is one specific setup that you can apply at once or save as a preset.
- **Run sheet** — The guide ends with a short numbered plan for the session (what to do before, during and after, and what students do on their own devices). It is shown only in the guide and has a Copy button.
- **Rewards and picture names** — A session can add a reward word that makes the screen show a picture or message (text, an emoji or both) when someone keys or types it. New student keys start with friendly animal names. Existing emoji mappings are never changed.
- **Speed and pauses choices** — Intermediate and Expert teachers choose the speed, the extra pauses between letters and the room size; a Novice gets good choices decided from the audience, and everything decided is listed in "What this setup will do" on the review.
- **Direction checks in the guides** — The Type, Practice, Hardware, Key and see the text, Practice sending and online conversation guides now warn when the beep or the longer pauses are set to ignore the direction (sent or received) of the Morse the guide creates.

### Changed

- **Lens blur** — Text blur in Lens now blurs the big letter much more, so it cannot be read from a distance while the dots and dashes stay sharp.
- **Lens hint** — The empty full-screen Lens says "Key a character" in Key mode and "Type a character" in Type mode.
- **Try Morse** — Choosing Setup Wizard in the Try Morse box now dismisses the box, like Close.
- **Guide engine** — A guide's forced settings and their review lines can be worked out from the answers, a guide can correct earlier answers when a later one narrows the choices, and the Teach goal's own wording, summary and preset name are supported. The unfinished first attempt at Teach was removed.

### Fixed

- **"Go to lesson" button in full screen** — The button and its advice lines no longer stretch tall because of the full screen's large line height.

## [2.12.0] - 2026-11-07

### Added

- **Practice sending Morse guide** — A new Setup Wizard goal that walks you through Send Practice: which keys count, the content (including the Koch lesson), how a round is checked and how many rounds, the keyer speed (only when a paddle is ticked and switched on), the pattern hint, where your keying goes (this device only or the full pipeline), the sidetone, whether to switch the main screen to Send practice now, and the screen. It never switches a key or an output on for you.
- **Experience level** — Most guides start by asking how comfortable you are with Morse and this app (Novice, Intermediate or Expert). Novice shows the essential steps, Intermediate adds the usual choices such as speed and how things are checked, and Expert shows everything. Skipped steps keep their current settings and the review lists them. Your level is remembered for the next guide, some guides suggest different starting values for each level, and a preset you load always wins.
- **Leave practice mode step** — The Key and see the text, Decode, online conversation and output hardware guides start with a question when a practice mode is on, offering to switch the main screen back to Send on Enter.

### Changed

- **Guide renamed** — The keyer guide that was called "Practice sending Morse" is now "Key and see the text" (its steps are unchanged); the new goal sits directly below it.
- **Cards in small steps** — Copy Practice, Send Practice, both Firebase cards, MIDI output, WinKeyer, the mouse and touch keyers and the Keyboard Encoder are shown in the guides as several small steps, each with its own explanation, instead of one crowded card. Settings looks as before.
- **Copy practice pipeline** — The Practice receiving Morse guide now lets you choose the pipeline instead of forcing "this device only" (which stays the default).
- **Hardware guide** — The Encoder speed and Farnsworth steps now come after the routes and appear only when a MIDI or serial route is on, since a WinKeyer times itself.
- **Type guide** — The Send mode choice offers only Send on Enter and Live.
- **Single choices** — A guide question with a choice of options shows one list and the explanation of the selected option below it.
- **Key names** — The Send Practice key picker shows keys as characters ("[ / ]") instead of key codes.

### Fixed

- **Word wrapping in full-screen Send practice** — A word is kept whole and moves to the next line when it does not fit; only a word longer than a line is broken, and characters such as `/` and `-` are no longer places to split a word.

## [2.11.0] - 2026-11-07

### Added

- **Send Practice** — A new card in Settings → Other, the mirror of Copy Practice. The app shows random characters, words, callsigns or a Koch lesson (with its own lesson setting) and you key them with any key input you pick: keyboard straight keys and paddles, MIDI or serial keys and paddles, the mouse, touch and sprite keys, or a straight key via the microphone. Keyed characters are scored with the same colour-coded feedback and accuracy as Copy Practice, with your keying speed in WPM. The prompt turns green and red as you key (the default "As you go"), or is checked at the end automatically or with the Check button; the next character to key is shown bigger and blue in every mode. Mistakes need no deleting: after every character the keying is lined up with the whole prompt, so repeats, wrong and skipped characters are tolerated, and a round that is nearly done waits about 3.5 seconds for corrections before it ends. After a round, the next key you press starts the next one, and so does the first key you press when no round is showing; "Go to lesson" in the Koch advice starts the first round of that lesson at once. When it is clear you have finished, the round ends after 1 second instead of 3.5. A pattern hint for the current character (on by default), 1–5 round sessions with averages, and the Koch "go to the next lesson" advice. **Hear it first** plays the character you are about to key on this device only, and keying `<HH>` erases the last keyed character. By default keying stays on this device: nothing reaches the serial, MIDI, WinKeyer or RTDB outputs unless you choose the Full pipeline. It works on the main screen and in the full-screen Key mode, and Help has a new section 3.6.

### Changed

- **Mode select on phones** — The Mode select, Start, Clear and full-screen buttons stay on one row at 360 px wide even with the grouped options.
- **Full screen locked in the practice modes** — While Send practice is the mode the Key/Type toggle is disabled and the view stays in Key mode; while Copy practice is the mode it stays in Type mode. Your own choice is restored afterwards.
- **Send Practice Koch count** — Choosing the Koch method in Send Practice sets 5 groups of 5 characters (Copy Practice keeps 10).
- **Scrolling prompt** — The Send Practice prompt is a single line that slides smoothly like a news ticker, always keeping the character to key next in the middle of the box (directly above the pattern hint), so a long prompt never grows the box or pushes the straight-key sprite down. The full-screen view uses the same prompt box, pinned at the top above the output area.
- **Mode select grouped** — The Mode select lists Send on Enter and Live under "Typing", and Copy practice and Send practice under "Practice". The former "Practice" option is now called "Copy practice".
- **Practice code shared** — Copy Practice's sequence generation and scoring moved into shared helpers used by both practices. Copy Practice behaves exactly as before.

## [2.10.4] - 2026-11-06

### Added

- **Searchable emoji picker** — The emoji picker now lists the full emoji set (nearly 2,000 emojis in nine tabs) and its search box works: type any word of an emoji's name or tags ("birthday", "party", "heart eyes") to find it across all tabs. The list loads the first time the picker opens, so start-up size is unchanged.
- **Made-up prosign triggers** — An emoji trigger written as two or more letters in angle brackets, for example `<XY>`, is keyed as the letters run together and recognised again when received, so you can replace your own prosigns with an emoji or text. Typing `<XY>` in the encoder sends it the same way. The emoji editor explains how a made-up prosign is recognised.
- **Select all for emojis** — A "Select all" checkbox above the emoji list switches every mapping on or off at once, with a dash state and an "N of M on" count when only some are on.

### Changed

- **Emoji triggers wait for the end of the word** — A trigger is replaced only once the word is finished (the space after it has arrived), so `FB` is replaced but `FBI` is never mistaken for it while you are still typing or keying.
- **Emoji editor refuses illegal triggers** — OK is disabled, with the reason shown, for a trigger that is already used (`+` and `<AR>` count as the same), a made-up prosign with fewer than two letters, or one that sounds exactly like an existing character or another of your triggers.
- **Consistent pill buttons in Settings** — Every text action button in Settings is now a pill (Add Emoji, Add Mapping, Test Output, WinKeyer Test and Clear Buffer, Mic calibration, "Turn audio output off"), as wide as its text. Buttons that belong together, such as Key Open and Key Closed, share one row with equal widths when they fit. The old per-feature button styles were removed.
- **Round buttons** — The colour reset buttons and the emoji picker button are now round icon buttons like the other round buttons.
- **Calibration timeout** — Mic calibration gives up after 3 seconds without a signal and says so, instead of staying on "Measuring…".
- **Full screen typing cursor** — In Type mode the blinking cursor now sits where the next typed character will appear, stays visible while you type, and is as tall as the letters of the chosen font.
- **Quieter fireworks** — The firework sparkle sounds are quieter.

### Fixed

- **Unsent text reaching the output** — In full screen Type mode, clearing the input area, or backspacing away unsent text, no longer copies that text into the output area. Normal sending is unchanged.
- **Round help buttons** — The "?" help buttons keep their round shape and symbol on touch devices.

## [2.10.3] - 2026-11-06

### Added

- **Firework sounds** — Every burst now has a synthesised report (no audio files): a crack, a deep thump, a rumbling tail that is longer and lower for bigger shells, and a scatter of tiny crackling pops that thins out as the stars burn away (heavy for willows, light for rings), with a full, loud report. The sound lags the flash by only 30–100 ms, and pitch, length, loudness, delay and stereo position vary slightly with every burst and follow where it bursts on screen. It plays on the device's default output, never on the Morse sidetone or key-output routes, and stays silent when the device asks for reduced motion.

### Changed

- **Koch finale polish** — The firework show waits until the text colour change has finished, plus one second, before the first burst (about 5 seconds on the main screen, 3 seconds in full screen). On the main screen the parchment now darkens by 85 % in 3 seconds, and the text then turns amber over 2 seconds; in full screen all the text fades to amber over 2 seconds, together with any results and feedback letters. In full screen on a phone the on-screen keyboard is closed when the course is finished so the show has the whole screen. Each burst has a small bright white crackle at its centre inside a wider soft glow in the colour of the shell, which fades slowly and falls with the sparks. The show plays 20 % slower, so bursts, trails and fades last longer, and its motion is smoother.

## [2.10.2] - 2026-11-05

### Added

- **Fireworks for finishing the Koch course** — Scoring above 90 % on lesson 40 now plays a see-through firework show over the output area, on the main screen and in full screen, with a congratulation message. Round, ring and gold willow bursts throw out thin sparks that slow, droop and leave fading light trails, followed by tiny flickering white stars. On the main screen the parchment slowly darkens by 70 % (over 7 seconds) so the show is easier to see. It keeps playing until you clear the screen, never takes clicks, and shows a single still frame when the device asks for reduced motion.
- **Koch lesson heading** — The practice briefing and the practice note under the input box are headed "Koch lesson N - characters" (for example "Koch lesson 2 - U") instead of "Practice session" / "Practice".

### Changed

- **Clearer practice text** — The multi-round briefing now reads, for example, "2 rounds of 10 groups, / 5 characters each. / Type what you hear, / hit Enter to validate." (words and callsigns read "2 rounds of 5 words each"), without the redundant "After the final round, view your average." line. The note under the input box uses the same wording, drops "plays", "random" and "then validate your answer", and starts its text on the line after the heading. Practice messages wrap whole words instead of splitting them.
- **Replay and reveal buttons see-through** — The replay and reveal buttons on the main screen and in full screen are now mostly transparent, so text underneath stays readable.
- **Practice output clears itself** — The Clear button is now enabled while a practice briefing or summary is showing. Changing any practice setting that shapes the exercise (content, counts, lesson, rounds, feedback mode and so on) clears the output and input areas, and the practice session, while in Practice mode.
- **Menu order** — In both kebab menus, Symbols Ref now sits directly above Help.
- **Keyboard Keyer list** — Paddle mappings no longer repeat the paddle mode (for example "Iambic B") in the Settings list.
- **Update wording** — The App Updates card and Help 9.5 now say that a new version downloads in the background and is used the next time the app is opened or reloaded, or when you press **Update now**, and that the open app is never restarted automatically.

## [2.10.1] - 2026-11-04

### Changed

- **Koch next-lesson suggestion layout** — After a result above 90 %, the new character now sits on its own line ("New character: U") below "Over 90 % — ready for lesson N", so it reads clearly on phones.

## [2.10.0] - 2026-11-04

### Added

- **Koch method in Copy Practice** — A new **Koch method** Content type plays random characters from lessons 1 to N of the 40-lesson Koch order (1 – K, M … 40 – X), chosen with a **Lesson** select placed under Content. The newest lesson's characters come up about 30 % of the time, and at lesson 1 only K and M play. Choosing Koch method sets group size 5 and Count 10 (about a minute at 12 WPM); Koch practice is always Type-along, so the Character pool and Feedback options are hidden (your Feedback choice returns for other content types) and Rounds stays available, with a hint that estimates the round and session length from your speed, Farnsworth settings and lesson. After a result above 90 % (a round, or the average of a session) a suggestion offers **Go to lesson N+1** on the main screen and in full screen; at lesson 40 it says all lessons are complete. The Practice setup wizard offers it too. In practice, `=` is now shown and scored as `=`, not `<BT>`.
- **What's new** — After an update, a dismissable "What's new in vX.X.X" note shows once, and a **What's new** pill next to the installed version in Settings → Other → App Updates opens it again. The text is `WHATS_NEW` in `version.ts`.

### Changed

- **Select boxes line up in each card** — In Settings cards and wizard steps, the labelled select boxes of a card now start at the same left edge, set by the widest label of that card.

### Fixed

- **Long Lesson list closing on release** — In Chrome, clicking in the middle of the 40-item Lesson select and releasing the mouse closed the list; it now opens as a scrollable list below the select (Chromium 135 and later).

## [2.9.4] - 2026-11-04

### Changed

- **Clear menu shows only what can be cleared** — **Input area** appears only when there is typed or pending text, **Output area** only when the main output or the full-screen conversation has text, and **All text areas** only when both have content. The Clear button is disabled when everything is empty, and an open menu closes if the content disappears.
- **Clearing works on both screens at once** — **Input area** now empties the typed text on the main screen and in full screen together (and stops a send or replay in progress), and **Output area** clears the main output and the full-screen conversation together. In full screen, **Input area** is now offered in Key mode too whenever there is input to clear.
- **Send button disabled with nothing to send** — The Start transmitting button on the main screen and in full screen Type mode is dimmed and disabled when there is no text to transmit. It stays enabled while sending (as Stop) and while a replay is paused.
- **Top bar spans the full window** — On wide desktop windows the main-screen top bar now reaches both edges, like the full-screen toolbar; the content below stays at its previous width.

## [2.9.3] - 2026-11-04

### Added

- **Replay button for blurred text** — When text blur is on, a replay button (circular arrow with a play triangle) sits above the eye button on the main screen and in full screen. It plays the last line again (in Copy Practice, the finished sequence) without adding it to the screen again or changing Lens. The replay goes out at the Encoder speed through the same outputs as typed text, with the usual external-send confirmation first. The send button (the practice button in Copy Practice) pauses and resumes it; the replay button becomes a stop square while it plays, and Clear → Input area stops it too. Both blur buttons are disabled while there is no text on screen.
- **Input area in the full-screen Clear menu** — In Type mode the full-screen Clear menu now has **Input area**, which clears the text you typed (or the Type-along answer) and stops a send or replay in progress.

### Changed

- **Clear menu names** — "Input box" is now **Input area** and "This text area" is now **Output area**, on the main screen and in full screen.
- **Lighter Lens effects** — The letter no longer has a filter (its edges are sharper), it fades in without scaling, and the glow around the symbols is made of soft stacked outlines instead of a blur. The look stays close to before while using less processing, which may reduce audio crackle while sending in Lens.
- **Audio status without a background** — On the main screen the "Audio is running" / stopped text keeps its colour but no longer has a coloured box behind it.

### Fixed

- **Reveal icon size on phones** — The eye icon on the main screen is no longer squeezed on touch devices.
- **Pause resumes the whole character** — A character cut short by Pause or Stop is now played again in full on resume instead of being skipped (WinKeyer, MIDI and RTDB still receive it only once). Pressing resume right after pause no longer leaves playback stuck.

## [2.9.2] - 2026-11-03

### Changed

- **Straight-key icon on the main screen** — The icon left of the audio status ("Audio is running") is now the straight-key icon from the Morse Speeds Keyer row, at the same 28 px size.
- **Mode select looks like a pill** — On the main screen, the Mode select now has the pill look of the full-screen Font select, with the flat background of the round buttons beside it. On phones (480 px and below) the row spreads Mode, TX, Clear and Full screen evenly across the width, with Full screen flush right, and the round buttons have more space between them.

### Fixed

- **No blue box when pressing a select** — Pressing the main-screen Mode select or the full-screen Font select no longer flashes the browser's blue tap highlight around it. Keyboard focus still shows an outline.

## [2.9.1] - 2026-11-03

### Added

- **Presets in both kebab menus** — The main-screen and full-screen menus now have a **Presets** button that opens the Presets dialog directly. The menu order is Symbols Ref, Setup Wizard, Presets, Settings, Help (Try Morse stays in the main menu).

## [2.9.0] - 2026-11-03

### Added

- **Morse Speeds in both kebab menus** — The speed controls of the main-screen and full-screen menus now sit under a collapsible **Morse Speeds** pill at the top. It is always collapsed when a menu opens, and in the full-screen menu it and **Styling** open one at a time. **RX** and **TX** show the speed the decoder currently follows (with a dots-and-dashes icon that hints at the adaptive tracking) and a round reset button; their +/− buttons are gone, so start speeds are set in Settings → Other → Morse Speeds. **Encoder** (keyboard icon) and **Keyer** (morse key icon) have round −/+ buttons. All four values line up in one column.
- **Hold to change the font size** — In full-screen Styling, holding the font size − or + button keeps changing the value and speeds up the longer you hold, so ×1.0 to ×10.0 takes about two seconds. The value is saved when you release.

### Changed

- **Styling uses − / + buttons** — The font size and row spacing sliders in the full-screen Styling block are now an icon, a round − button, the value and a round + button, as wide as the pill buttons. Row spacing is a fixed whole-number scale from ×1 (tightest) to ×10 (widest). Saved values are unchanged.
- **Font picker looks like a pill** — The full-screen font selector now matches the menu pill buttons, and the Styling rows no longer hang out past them.

## [2.8.5] - 2026-11-03

### Fixed

- **Pill buttons on the main screen** — **Update now** in the update notice, **Re-enable MIDI**, **Keep screen on** and **Tap for full screen** now look like the shared pill buttons (round, with their own hover) instead of the flat grey button with square corners. The main screen's general button style now skips `.pill-btn` without changing its specificity, so other buttons are unaffected.

## [2.8.4] - 2026-11-03

### Fixed

- **Pill buttons inside Settings cards** — **Check for updates** / **Update now** in the App Updates card, and **Keep screen on** / **Go full screen** in Screen Settings, now look like the shared pill buttons instead of the flat grey card button. The shared card button rules skip `.pill-btn` without changing their specificity, so the round Help "?" buttons are unaffected.

## [2.8.3] - 2026-11-03

### Added

- **Check for updates** — Settings → Other has a new **App Updates** card with the installed version, a status line and a **Check for updates** button, which becomes **Update now** once a new version has been downloaded. The app also checks by itself when it starts, when you come back to it and every 30 minutes, and shows a dismissible notice with **Update now** on the main screen. A new version is never installed without you pressing the button. Reloading to pick up a new release is no longer needed. Help 9.5 explains it.

### Changed

- **Morse Speeds sections open one at a time** — Opening one speed closes the others, and all of them close when the Morse Speeds card collapses.
- **Kebab menus are narrower and steady** — Both menus are now 234 px wide (10% narrower) and keep room for the scrollbar, so the items no longer change width when it appears.
- **Back closes an open kebab menu** — On the main screen and in full screen, the browser or phone Back button now closes an open menu first.
- **Firebase caching** — `firebase.json` now sends `Cache-Control: no-cache` for `index.html`, `ngsw.json`, `ngsw-worker.js` and `manifest.webmanifest`, so a new deploy is noticed straight away.

### Fixed

- **No pull-to-refresh inside dialogs** — Dragging down in Help, Symbols Reference, Settings, the Setup Wizard or full screen no longer reloads the app on Android and desktop browsers.
- **Extra Back presses after a reload** — Reloading the page with a dialog open used to leave history entries behind, so leaving the app took several Back presses. The app now removes them on start-up, and one Back from the main screen exits.
- **Morse Speeds + button alignment** — The + button now sits directly below the Help "?" button in each speed section.

## [2.8.2] - 2026-11-02

### Fixed

- **Help tables wrap normally again** — The 2.8.1 fix for Help scrolling sideways also let table cells break words anywhere, so tables wrapped heavily. Only paragraphs, lists, headings, preformatted text and note boxes break long words now. Table cells wrap at spaces only, and on phones table text is smaller (about 11 px at 360 px wide) so tables fit without wrapping. A table that is still wider than the screen scrolls inside its own box; the Help page still never scrolls sideways.

## [2.8.1] - 2026-11-02

### Added

- **Smooth expand and collapse** — Settings cards, the Morse Speeds sections, the fullscreen menu's Styling block and the setup guide's "More goals" now slide open and closed instead of jumping. Nothing animates when the device is set to reduce motion, and a section toggled mid-slide reverses from where it is.
- **Clear menus fade** — The Clear menus on the main and fullscreen screens fade in and out. The two kebab menus appear and disappear instantly.

### Changed

- **Shorter setup guide names** — "Type text and hear it as Morse" is now "Type and hear Morse", and "Talk to other people over the internet" is now "Talk over the internet" (goal list, guide title and Help).
- **Help "?" buttons stay beside their text** — In Settings cards and setup guides, the "?" no longer drops onto a line of its own on narrow screens. It sits in a fixed column at the right of each hint box with the text centred beside it, and the "?" next to a dropdown lines up with the one above. The setup guide's step title is level with its "?" too, and the mapping editors' hints keep text and "?" on one row.
- **Both kebab menus have the same width** — The main and fullscreen menus are now 260 px wide (or the screen width minus a small margin), and no longer change width when Styling is expanded or the font size slider reaches ×10.0. The fullscreen menu always opens with Styling collapsed.
- **Quieter keep-alive tone** — The inaudible tone that keeps the audio device awake is now at −80 dB instead of −100 dB, because at −100 dB it rounds to silence on a 16-bit output and the device could power down and pop on the next beep. Sidetone latency is unchanged.

### Fixed

- **Loading a preset now switches live inputs and outputs** — Applying a preset that turns MIDI input (or MIDI output, serial, WinKeyer, RTDB, microphone or CW detector) off used to change only the switch while the running input kept working. The preset now starts and stops the running channels the same way Revert does.
- **Help no longer scrolls sideways** — On narrow phones, wide tables, long words and preformatted text could make Help scroll left and right. They now wrap, and Help scrolls only up and down.
- **Possible crackle after a tone** — Released tones now fade to exactly zero instead of an ever-smaller value, which some mobile processors handle slowly and which may cause a short crackle.
- **No blue tap rectangle on buttons** — Pill buttons, dialog buttons, kebab pills, icon buttons and toggles no longer flash the browser's blue tap highlight on touch screens.

## [2.8.0] - 2026-11-01

### Added

- **Trivia cards in Help** — Help has a new "Did you know?" card style with a yellow accent, a lightbulb icon and a short title, so short Morse code stories stand apart from examples and notes. There are 19 cards spread through the chapters, each of 2–4 short sentences: the first long-distance message (1844), the "fist" every operator has, why PARIS measures speed, why E is a single dit, how SOS differs from CQD, callsign prefixes, the Koch method, straight keys, bugs and "iambic" paddles, left- and right-handed keying, why Morse is called CW, Morse by light, sound or touch, QRP low-power operating, the "Victorian Internet", Morse in aircraft navigation beacons, what AR, SK, BT and KN meant, 73, 88 and CQ, American versus International Morse, and the end of SOS at sea. (#115)

### Changed

- **Farnsworth story** — The note about Donald R. "Russ" Farnsworth (W6TTB) in Help 8.5 moved out of the instructions into a trivia card. (#115)

## [2.7.4] - 2026-11-01

### Changed

- **Expanded disabled cards stand out** — In Settings, a disabled card that is expanded now has the same bright border as an enabled card, so you can see where it starts and ends. Its header and content stay dimmed so it still reads as off, and the border goes dark again when you collapse it. (#120)
- **One card open at a time** — Expanding a Settings card collapses the others, and the opened card is scrolled into view if the collapse moved it. Cards opened from the Setup Wizard goal list follow the same rule. (#120)

## [2.7.3] - 2026-11-01

### Changed

- **Shorter card text** — Settings cards and their wizard steps now show one short line instead of paragraphs. Each card starts with a short description and a `?` button that opens the matching Help section. More specific `?` buttons sit beside the field they explain: Firebase channel privacy under the secret, tone and bandwidth, mic wiring and calibration, audio key output wiring, and the RX/TX selectors. The Name and Colour hints use the same wording on every card, and the on/off lines in wizard steps are shorter. Cards without any text, such as Straight Key via Mic and Sidetone, now have a short description. (#114)
- **RX and TX help** — Every "Used for", "Forward" and "Active on" selector has a `?` after it that opens Help 5.1, which now explains what RX and TX mean and why the decoder keeps separate speed memories. The Type wizard's RX/TX step opens the same section. (#114)
- **Help wording** — Help sections 2.2, 5.1, 6.4, 7.1, 8.4–8.8 and 10.2 are reworded in plain language. The audio key output wiring and low-voltage tips moved from the card into Help 7.1, the prosign table into Help 8.6, and the mic wiring into Help 6.4. Help 7.1 no longer says to try DC mode first; most sound cards need AC Tone. (#114)
- **Wizard text** — Step introductions and the preset and review notes in the Setup Wizard are shorter. (#114)

### Removed

- The "Read Firebase Help" text link on the Firebase RTDB cards, replaced by the `?` button.

## [2.7.2] - 2026-11-01

### Added

- **Auto full screen** — A new **Auto full screen** switch puts the whole browser page into full screen (not the app's own full-screen view). Browsers only allow it after a tap or key press, so after a reload the app waits for your first tap or key press, or you can use the **Tap for full screen** prompt on the main screen. If you leave full screen (Esc or a swipe) the app does not pull you back in; it asks again only when the switch is turned off and on, or at the next start. It does nothing in an installed app (already full screen), and on iPhone, which has no browser full screen, the card says "Not available on this device". The setting is off by default and is saved with the profile and in presets. (#113)

### Changed

- **Screen Settings card** — The "Screen Wake Lock" card in Settings → Other is now **Screen Settings**, with no header toggle. It holds two switches, **Keep screen on** (the existing wake lock, same setting and behaviour) and **Auto full screen**, each with one short line, a `?` button that opens Help, and the toggle at the right. The wake lock status and retry button stay, in a shorter form. Help 9.6 is now "Screen Settings". (#113)

## [2.7.1] - 2026-11-01

### Fixed

- **No page scrolling in mobile browsers** — In Chrome on Android (and possibly on iPhone) the page was taller than the visible area while the browser address bar was showing, so the main screen could scroll up and down and the full-screen view could scroll slightly. The page height now follows the visible area, and the page no longer scrolls while the full-screen view is open or while the main screen shows the sprite layout (from 560 px of screen height). Page scrolling stays available when the on-screen keyboard is open and on shorter screens. The installed app and desktop are unchanged. (#112)

## [2.7.0] - 2026-11-01

### Changed

- **Sprite and text box fit the screen** — The key sprite on the main screen no longer needs a fixed 150 px of free space. It takes the room left below the text box, at most as tall as before and at least 100 px, and on a small screen the text box shrinks first (down to a minimum height) to make room. Below 560 px of screen height (including a phone in landscape) the sprite is hidden and the layout is the same as before. (#106)
- **Full-screen text fits its box** — The conversation text now sizes itself from the space it has: it shrinks on small phones, stays at its usual size up to a 1366 × 768 monitor, and grows in proportion on larger monitors, so the largest setting looks the same on a big screen as it did on 1366 × 768. (#106)
- **Row spacing and three visible rows** — Lines in the full-screen view can no longer touch or overlap: the row spacing slider now starts at -0.04 (rows at least 1.07 times the text size apart); saved lower values are shown as -0.04. With very large text the spacing tightens automatically, and the text size is limited if needed, so that at least three lines stay visible above the touch keys (Key mode with the touch keyer on). The empty space below the text no longer grows with the text size, which used to hide the lines at the top at the largest sizes. (#106)
- **No blinking cursor in Key mode** — The full-screen view no longer shows the blinking cursor bar in Key mode, where it appeared as a huge bar at large text sizes while keying with the touch keys. Type mode is unchanged. (#106)
- **Prosign pill height** — In the full-screen view a prosign such as `<BT>` is drawn in a pill as tall as a capital letter of the text, sitting on the same baseline as the letters beside it, with the prosign letters drawn smaller inside so they have a margin. The angle brackets are kept. (#106)
- **Steady text while keying** — In Key mode one row below the text is kept for the dots and dashes being keyed. When the symbols are decoded and the row empties, the text no longer scrolls back up, so the next symbols appear in the same place. That row counts as one of the three visible rows. (#106)
- **Font size slider is a multiplier** — The full-screen font size slider now runs from ×1.0 (the fitted size) to ×10.0 and shows the multiplier instead of pixels. Saved sizes keep their look (the old maximum, 184, is ×7.7); presets and files with sizes up to 240 are accepted, so a file saved with a larger size is rejected by older versions. (#106)
- **Full screen follows the shared viewport** — The full-screen view and the main-screen menus now take their visible height from the shared viewport service instead of their own listeners; the view still stays above the on-screen keyboard. (#106)
- **Build budget** — The per-component stylesheet warning limit is now 40 kB (it was 30 kB). (#106)

## [2.6.0] - 2026-11-01

### Changed

- **Main-screen top bar matches the full-screen bar** — The bar on the main screen now has the same height (48 px minimum), background, bottom border and spacing above and below the buttons as the full-screen bar, and sits flush at the top of the screen. The bar no longer appears to shift or resize when you switch between the main screen and full screen. It uses less vertical space, so the cards and the sprite below move up and the sprite can use the extra room. (#109)
- **Smaller gap under the top bar** — The space between the top bar and the first card on the main screen is half of what it was (also in short landscape). (#109)
- **RTDB status icon** — The RTDB icon in the main bar is the same size as in the full-screen bar (16 px icon, 6 px label), so it no longer looks smaller after switching to full screen. (#109)

## [2.5.0] - 2026-11-01

### Added

- **iPhone support** — The app is now adapted for iPhone, in Chrome (recommended) and Safari. Everything iPhone-specific switches on only when the browser is detected as iOS WebKit, so Android and desktop behave as before. (#94)
  - **Keyboard and screen** — Settings, the Setup Wizard, Presets, Help and all dialogs follow the visible screen, so a tapped field stays above the on-screen keyboard and no empty gap is left when it closes. Content stays clear of the notch and the home bar, also in landscape. The page behind a dialog no longer scrolls, and text fields are at least 16 px so iOS does not zoom when you tap one. (#94)
  - **Keying surfaces** — Long-pressing the key sprite or the fullscreen touch keys no longer opens a copy or selection menu. Text outputs stay selectable. (#94)
  - **Audio** — When iOS pauses audio (a phone call, an app switch, a page refresh) the status line shows **Audio is paused** and the next tap or key press anywhere resumes it; a **Tap to resume audio** button is also shown. On iPhone the app asks iOS to play sound like a media player, which usually avoids the ring/silent switch muting it. The microphone and CW detector now use the real audio sample rate and fall back to the device's own rate if iOS refuses 48 kHz. (#94)
  - **Not available on this device** — MIDI, Serial, WinKeyer and Vibration cards say so, with a reason that names iPhone browsers on iOS. In the Setup Wizard the MIDI keyer choice is disabled when MIDI is unsupported, and the Connect output hardware guide shows a single "Not available on this device" step when none of MIDI, WinKeyer or Serial is supported. (#94)
  - **Install hint** — The Try Morse guide shows a yellow pill when the app is not installed: **Add to Home Screen** on iPhone (opens the steps in Help) and **Use it as an app** on Android (opens Chrome's install dialog, with a **More in Help** link). It never shows in the installed app. The home-screen tags (standalone, name MCS, black status bar) are added on iPhone only. (#94)
  - **Help** — New section 9.7, **Using Morse Code Studio on iPhone**: which browser to use, audio resume, the silent switch, what is unavailable, keyboard and notch behaviour, and screen-on and relay notes. Section 9.2 now says that only Safari can install the full-screen app. The two iPhone audio rows in Troubleshooting point to it. (#94)

### Changed

- **Compatibility notes** — The README and Help compatibility notes now cover Chrome on iPhone, which uses Apple's WebKit and behaves like Safari. (#94)
- **Touch button sizing** — The main coarse-pointer button rule now excludes the shared pill buttons, as the project convention says, so any pill in the main screen uses the shared pill size on touch screens. (#94)
- **Audio recovery** — The audio keep-alives also recover the iOS-only `interrupted` state, and a failed resume no longer raises an unhandled promise error. (#94)

## [2.4.0] - 2026-10-31

### Added

- **Same menu in both kebab menus** — The main menu and the full-screen menu now both offer Symbols Ref, **Settings**, **Setup Wizard** and Help (the main menu also has Try Morse; the full-screen menu has Lens and a collapsible **Styling** section that starts collapsed each time). Settings and the Setup Wizard open above the full screen and return to it when closed. The Settings gear in the header, the wand in Settings and the gear in the wizard goal list are gone. (#104)
- **Back button closes popups one at a time** — In Settings, the browser Back button now closes the popup on top first: mapping editors, the emoji editor and picker, Reset, Revert and result dialogs, scan results, notices, and Presets (which first steps out of a menu or a review, also when opened from the wizard goal list). (#104)
- **Delete from the list, with confirmation** — Every mapping list (keyboard, MIDI, serial and emoji) has a delete button beside Edit that asks before deleting and names the mapping. The Delete button is removed from the edit popups and from the wizard's mapping page. (#104)
- **Help for MIDI notes** — A **?** button beside the note, octave and number fields of the MIDI editors opens a new Help section that explains how note names, octaves and the 0–127 number relate. (#104)

### Changed

- **Compact, scrollable kebab menus** — Less space between the speed controls and the buttons, and the menu uses all the height below its button. A scrollbar is always visible with a shaded edge where there is more to see. Tapping anywhere outside, including the sprite key, closes the menu. (#104)
- **Short mapping rows** — Rows now read `Straight 76` or `Paddle 82|84` (and `Z|X`, `DSR|CTS`). Device, channel and port are in the editor, and the wizard Review still shows them. Wizard mapping lists have taller rows and larger buttons. (#104)
- **Revert and Save follow the real state** — Putting a setting back by hand disables Revert and Save again. (#104)
- **Speed reset button** — The reset button beside the RX and TX speed returns the speed to 12 WPM and saves it. (#104)
- **Lens** — The character is 5% larger and sits closer to its symbols, the prosign bar is drawn right above the letters, and the user name keeps the same size. (#104)
- **Preset review** — The hardware and relay acknowledgement checkboxes are shown above the list of changes. (#104)
- **Presets icon** — A folder icon replaces the double arrows. (#104)
- **Wizard Escape** — Escape (and Back) on a mapping's page returns to the mapping list and asks to discard only if you changed something. (#104)
- **Dialog buttons on narrow screens** — Cancel and OK stay side by side down to 320 px; the wizard prompt reads **Stay** / **Discard**. (#104)

### Fixed

- **Straight-key sprite** — Only the key itself presses the key, not the empty sides of the image. (#104)
- **Escape in mapping editors** — Escape now closes a Settings mapping popup. (#104)
- **Help buttons** — The Help close and Help Home buttons no longer touch the desktop scrollbar. (#104)

## [2.3.0] - 2026-10-30

### Changed

- **Bundled fullscreen fonts** — The fullscreen view now offers four fonts that are built into the app and look the same on Android, iOS, Windows, macOS and Linux: **Typewriter** (Courier Prime), **Classic** (Merriweather), **Readable** (Atkinson Hyperlegible) and **Cockpit** (B612 Mono). Each font is downloaded from the app itself the first time it is used and then works offline. The former Arial-style option is removed; a saved setting that used it falls back to Typewriter. (#93)

## [2.2.6] - 2026-10-30

### Fixed

- **Screen wake lock is reacquired automatically** — With Screen Wake Lock enabled, the lock is now requested as soon as your saved settings load, so it is active after you close and reopen the app. It is re-checked whenever you return to the app and every 10 seconds, and requested again if the browser dropped it. The browser releasing the lock no longer switches the setting off. (#101)

### Added

- **Wake lock warning** — If the browser refuses the request, an amber banner on the main screen shows the reason and a **Keep screen on** button to try again. The Screen Wake Lock card shows the same status and button. (#101)

## [2.2.5] - 2026-10-30

### Added

- **Revert in Settings** — A **Revert** button beside **Save** at the bottom of Settings (greyed out when there is nothing to go back to) discards unsaved changes after a confirmation and restores the settings last saved for this device. The confirmation names any keying or relay route it would switch back on. Running RTDB, MIDI, serial, WinKeyer, microphone, CW detector and wake-lock states are brought in line with the restored settings. (#99)
- **Export file name** — Exporting a preset now shows the generated file name first so you can change it; nothing downloads until you press **Save**. (#99)
- **Re-enable MIDI button** — The notice shown when MIDI could not be restarted after a page refresh now has a **Re-enable MIDI** button. (#99)

### Changed

- **Same pill buttons in every dialog** — Dialog buttons (Presets, confirmations, scan results, emoji and mapping editors, Settings footer) share one pill style, with a red-tinted pill for destructive actions. Preset labels are simpler: **Back** and **Apply** in the review, **Save** for name forms, **Load** when importing, and **Cancel** instead of "Keep". (#99)
- **Save button** — "Save Settings" is now **Save** and, like Revert, keeps a fixed width; it is green only while there are unsaved changes. (#99)
- **MIDI after a refresh** — If the browser has already granted MIDI access, MIDI that was on starts again automatically after a page refresh. (#99)
- **Closing a preset review** — Closing the review (X, Escape or clicking outside) returns to the presets list instead of closing the dialog. (#99)

### Removed

- **"Active now, not saved" banner** — The banner at the top of Settings, which moved the layout, is gone; the Save and Revert buttons show the unsaved state instead. The "New device profile" banner stays. (#99)

## [2.2.4] - 2026-10-30

### Changed

- **Settings are defined where they belong** — Each settings item now owns its settings, defaults, allowed values and mapping types in its own model file, instead of one large settings service. Behaviour is unchanged: the defaults are identical and presets and settings files keep the same format. The settings service now only composes them and holds the common settings (speeds, paddle mode, fullscreen display, wake lock). (#97)
- **Preset and settings-file checks come from the items** — Every setting except the Firebase channel secrets is now included in presets and settings files automatically, and its allowed values are checked from the item that owns it. The snapshot files were renamed from "transfer" to "snapshot" and the Presets dialog code was renamed to match. (#97)

### Fixed

- **Invalid sprite key source in a preset** — Importing a preset or settings file whose sprite key source is not RX or TX is now rejected, like the other choice fields. (#97)

### Removed

- **Old settings migrations** — Profiles saved by much older versions are no longer converted. Settings missing from a saved profile or preset take their default value, and old mapping data from before the multi-mapping settings may be replaced by the defaults. (#97)

## [2.2.3] - 2026-10-29

### Fixed

- **Lens keeps the previous character while you key the next** — In Lens mode a keyed character no longer disappears as soon as you start the next one. It stays on screen, fading gradually (to 5% over 70% of an average letter at your speed), while the new symbols appear below it, and the new character replaces it once decoded. The same happens when the previous character was typed or received. With reduced motion the faded character is shown at a fixed 40% opacity. (#95)

## [2.2.2] - 2026-10-28

### Fixed

- **No Farnsworth question when practising sending** — The "Practice sending Morse" guide no longer asks about Farnsworth timing. Farnsworth only stretches gaps the app generates (the keyboard encoder and played-back received or relayed Morse), never the timing of a straight key or paddle, so the page changed nothing. The keyer speed page still appears when a paddle is set up. The Help chapter on Farnsworth now says keyers are not affected. (#91)

## [2.2.1] - 2026-10-28

### Removed

- **Swipe to change Settings tab** — Dragging left or right in Settings no longer switches tabs on touch devices, so moving a slider can no longer jump you to another tab. Tap a tab, or use the Arrow, Home and End keys, to change tab.

## [2.2.0] - 2026-10-28

### Added

- **Lens mode** — A new Lens switch in the fullscreen menu turns the whole fullscreen view into a teaching aid. It shows only the latest character, large and centred, with its dots and dashes in large symbols underneath. It works in Key and Type mode and for RX and TX, uses the RX/TX or input colours, and shows the input name at the top left. Keyed characters show their symbols first and the letter once it is decoded; typed characters follow the sound as they are played; received Firebase RTDB characters show with the sender's name. The view fits the window and the space left above a phone keyboard.
- **Fullscreen font picker** — Choose Typewriter (Courier, the default), Classic (Times), Clean (Arial), Wide (Verdana) or Code (Consolas) in the fullscreen menu. It applies to the whole fullscreen view.
- **Choose your screen** — The "Type text and hear it as Morse" and "Practice sending Morse" guides end with a step to stay on the main screen, use the full screen, or use the full screen with Lens. Choosing the full screen or Lens opens it (in Type or Key mode) when the guide is applied.
- **Send mode in the Type guide** — The Type guide starts with a page for Send on Enter or Live, followed by a Keyboard encoder page.

### Changed

- **Fullscreen choices are remembered and in presets** — Key/Type, Lens, the font, font size, bold, row spacing and all fullscreen colours are saved with your settings (defaults: Key, Lens off, Typewriter) and are part of Presets and settings files. Older presets keep working with the defaults, and earlier display settings are carried over.
- **Dialog dim areas** — A text-selection drag that starts in a dialog and ends on the dim area no longer closes the dialog (Settings, Presets, Emoji, Mapping, Goals, Setup Wizard and Confirm dialogs).
- **Help** — New Lens mode section (Decoder chapter) and updated notes for the fullscreen font, remembered choices, the wizard screen step and the send mode.

### Fixed

- **Mapped keys after closing fullscreen** — Mapped keyboard keys are handed back to the main screen however fullscreen is closed (Back or Escape as well as Close), instead of staying off after leaving Type mode.

## [2.1.1] - 2026-10-28

### Added

- **Encoder speed in fullscreen** — The fullscreen kebab menu has an Encoder speed control (always present, in Key and Type mode), and the toolbar shows an Encoder indicator next to RX, TX and Keyer.
- **Slider with + and − buttons** — Farnsworth effective WPM and gap multiplier (whole numbers 1 to 10), and sidetone and audio key amplitude (0 to 100% in steps of 5), now look and work like the Morse speeds, with the value and explanation above the slider.
- **Delete on the wizard mapping summary** — Each row has an Edit and a Delete button. Delete only changes the guide's draft; Revert brings it back and nothing changes until Apply.

### Changed

- **Practice sending wizard** — Keyer speed and Farnsworth come after the keyer steps and only appear when a paddle is configured; their text says they apply to automatic paddle keying only.
- **Wizard mappings** — Keyboard, MIDI and serial mappings show one summary page; Edit and Add open a mapping, and Next or Back return to the summary.
- **Wizard buttons** — Revert and Apply are always visible and disabled when they do not apply, so buttons no longer shift. Disabled buttons are darker and more muted.
- **Copy practice feedback** — Options are listed Type-along, Blurred, Listen only, and Type-along is the default for new settings.
- **Farnsworth "Applies to"** — Options are listed Both RX and TX, RX Only, TX Only, and Both is the default for new settings.
- **Wordsworth gap multiplier** — Multiplies the standard 7-dit word gap by 1 to 4 in steps of 0.5; character gaps are unchanged.
- **Test Output buttons** — The sidetone and audio key tests are pill buttons.
- **Keyboard encoder** — Spaces at the start of a message are ignored, repeated spaces collapse to one, and trailing spaces are trimmed when sending in Enter mode (main screen and fullscreen Type mode).
- **Help** — Removed the Teach material and updated the Farnsworth, amplitude and practice feedback text.

### Fixed

- **Speed buttons on phones** — The − and + buttons are round again instead of stretched.
- **Fullscreen Type mode** — Typed text no longer jumps when its first letter is played on a new line.
- **Keyer speed text** — Removed an incorrect sentence about the TX decoder following a straight key.

## [2.1.0] - 2026-10-28

### Added

- **One Setup Wizard, rebuilt** — Every goal's guide now uses the same settings controls as Settings, so colour pickers, Detect for keyboard and MIDI keys, and per-mapping pages (with Add and Delete) work the same in both places. Each guide is declared as a flow of steps, which makes new guides easier to add.
- **Speed and Farnsworth in every sending goal** — Goals that send Morse ask for the speed first, then optional Farnsworth timing, with the same wording everywhere.
- **Sound step in every goal that plays Morse** — Type, Send, MIDI, Practice, Relay and Hardware end with the same "Hear the Morse" sidetone step. Decode only listens and has none.
- **Help from every step** — Wizard steps show a "?" button that opens the matching Help section on top of the wizard; closing Help returns to the same step.
- **Revert on every step** — Revert appears whenever something on a step changes and restores only that step.

### Changed

- **Teach goal** — The guided Teach setup is being redesigned. For now the goal shows a "Work in progress" step and changes nothing; classroom inputs can still be set up in Settings.
- **Browser Back with Help open** — Back now closes Help first when it is open over the wizard or Settings.
- **Smaller app** — The old wizard code was removed, cutting the app's main script from about 1.59 MB to 1.40 MB.

### Removed

- The temporary "Setup wizard (new, temporary)" menu entry; the regular Setup Wizard entry opens the new wizard.

## [2.0.1] - 2026-10-25

### Fixed

- **Presets dialog** — The Save and Import buttons are narrower, so they sit side by side on phones.
- **Phone dialogs** — The Setup Wizard goals list and the wizard steps open as inset, rounded dialogs like Presets instead of full-screen.
- **Wizard Revert** — Every step with answers now shows Revert when something on that step changes, and it restores only that step. This includes the decode, MIDI, relay, hardware and teach wizards. In the decode wizard, Revert also turns back on any audio output the wizard switched off, until the detector is on.
- **On-screen keyboard** — Pressing the sprite key, or keying from a non-keyboard input, removes focus from the main text box so the phone keyboard no longer pops up.
- **Closing the goals list** — Closing the Setup Wizard goals list no longer moves focus to the main text box.

## [2.0.0] - 2026-10-25

### Added

- **UX revamp complete** — Made it easier to start Morse, configure and save
  setups, and move from beginner tasks to advanced tools:
  - Safe first-use audio, an interactive Morse example, and clear live-versus-saved settings.
  - Named presets that can be saved, transferred, reviewed, and applied; wizards can load or save presets without conflating drafts and live settings.
  - Clearer practice and goal-based Settings discovery, with accessible keyboard, touch, and assistive-technology controls.
  - One fullscreen RX/TX conversation with explicit Key/Type input, plus guided setup for decoding, teaching, hardware, and relay.
  - Clear relay privacy information and safer review of output targets before enabling routes.

## [1.17.0] - 2026-10-24

### Added

- **Guided hardware and relay setup (WP10)** — Every goal opens its own
  draft-and-review wizard directly. The sending, MIDI input, online relay, and
  hardware wizards include the relevant keyer and mapping controls without
  leaving for Settings or Help. Relay secrets stay hidden from review; exact
  output targets and route changes are checked before Apply, with a separate
  explicit action required to enable a new hardware route.
- The output-route change checker is shared by wizard review and settings
  import, including target availability, routing changes, and acknowledgements.

### Changed

- Removed wizard Settings/Help navigation actions, kept the shared discard
  confirmation and keyboard focus behavior, and made the final route actions
  explicit.
- Presets keeps visible rounded boundaries on mobile, and the Settings Save
  button is width-capped on mobile.
- The practice-mode play control no longer shows adjacent text, and wizards no
  longer repeat the header close action with a footer Cancel button.

## [1.16.0] - 2026-10-24

### Added

- **Teach or demonstrate Morse (WP09)** — A new classroom guide in the Setup
  Wizard (graduation-cap goal). Pick any of: take turns sending, copy practice,
  and students joining from phones over a shared RTDB channel. It asks for up
  to four local students plus the teacher, which input devices you have, and a
  name, emoji and colour for each person, with MIDI device choice and "Detect
  key". It also covers Farnsworth timing, prosign display and actions, emojis
  and text blurring, each with its reasoning, then offers an optional preset
  and an explicit Apply. Radio paths (WinKeyer, radio keying, audio decoding)
  and the experimental pilot tone are not offered. Group scoring is not
  included.
- Wizards with nothing to apply show a Start button under the text (start
  typing, practicing, sending or decoding) that returns to the main screen;
  copy practice also selects Practice mode and focuses the input. "Try without
  saving" does the same.
- A wizard button in the Settings toolbar, and a Settings button in the Setup
  Wizard, switch between the two windows.

### Changed

- The Setup Wizard is now its own window, the same size as Settings, instead
  of a panel above the Settings tabs. Main goals are always visible; only
  "More goals" expands. Goals have one action and no longer show an arrow.
  Presets can be opened from the wizard window.
- The Settings Save button is now a rounded pill like the other buttons.
- Try Morse pills are narrower and have no icons.
- MIDI input device listing reports unsupported browsers and denied access.

## [1.15.0] - 2026-10-24

### Added

- **Setup Wizard (WP08)** — "Set up by goal" is now the **Setup Wizard**, with a
  magic-wand pill in the main menu and the Try Morse box. Three goals open a
  step-by-step guide directly: type text and hear it as Morse, copy practice,
  and decode Morse from sound. Each guide keeps a draft, lets you go back or
  skip a step, shows exactly what would change, and applies only what you
  confirm. Typing and practice include Farnsworth timing. The decode guide can
  turn audio output off and turn the detector on from its own buttons, never
  starts audio or asks for the microphone, and warns about feedback loops.
  The last screen offers "Try without saving" and "Open settings".

### Changed

- The goal list uses a larger icon per goal, scrolls inside its panel, and
  "More goals" is a row that is replaced by its goals. Other goals show their
  hint in a dismissible dialog instead of a yellow line under the list.
- The decode goal is now called "Decode Morse from sound", and the MIDI paddle
  or key goal moved to More goals.
- Icons on the main and fullscreen menu pills and on the Try Morse buttons;
  the Try Morse text is shorter and Escape closes it.

## [1.14.0] - 2026-10-24

### Added

- **Set up by goal (WP07)** — A collapsible "Set up by goal" entry above the
  Settings tabs lists what people want to do (practice sending, type text,
  copy practice, paddle through MIDI, talk over the internet, plus more goals
  for radio/hardware and audio decoding). Choosing a goal switches to the
  right tab, collapses the other cards and opens the matching card with a
  short yellow hint and, where useful, a "Next" link. It only navigates and
  never changes settings or starts audio. Each tab also shows a one-sentence
  description, and the Help chapter on inputs explains the feature.

### Changed

- **Sidetone defaults and stereo** — The sidetone now defaults to 650 Hz at
  amplitude 1 on both stereo channels (Key Output and Pilot are off by default,
  so nothing overlaps). The Channel setting gains a "Both (stereo)" option; when Both is
  chosen and Key Output or the Pilot tone uses a channel on the same device,
  the existing channel-conflict warning explains which channel overlaps.
- **RTDB required fields stay visible** — In the Firebase RTDB input and
  output cards, empty required fields (channel name, secret, sender name) are no
  longer dimmed while the channel is disabled, so it is clear what to fill in
  before enabling it.
- The settings edit modals and the emoji picker now live under
  `components/settings-modal/`.

## [1.13.0] - 2026-10-24

### Changed

- **Single full-screen conversation (WP13)** — The separate full-screen
  Decoder and Encoder views are merged into one persistent conversation that
  opens directly from the ⛶ button. A Key/Type toggle beside Close switches
  between mapped-key keying and inline typing without changing saved settings.
  Type mode focuses the conversation immediately (raising the on-screen
  keyboard on phones), with Tab cycling conversation, play/transmit button,
  toolbar.
- **Practice in full screen** — Practice runs in Type mode; the brief, results
  and Type-Along text appear at the top of the conversation with typing under
  the challenge characters. Switching to Key stops practice and removes blur.
  Clear actions now remove the practice brief and results.
- **Practice on the main screen** — Keyboard keyer, mouse keyer and the
  straight-key sprite are disabled while Practice is selected; only typing is
  accepted.

### Fixed

- **Presets saved before v1.12.0** are loaded again (missing newer settings
  get defaults) instead of being reported as damaged, and a recovery option
  can download or remove unreadable preset data.

## [1.12.0] - 2026-10-23

### Added

- **Practice discovery and guidance** — The encoder mode now uses the concise
  **Practice** label and explains the configured content, feedback style,
  available action, and eligible Full-pipeline external routes without starting
  playback when selected.
- **Type-Along Rounds** — Type-Along practice can now run 2–5 transient rounds.
  A pre-session briefing explains the exercise, each round retains its
  existing feedback, and a final summary lists every round percentage and the
  average. Results are not saved.

### Changed

- **Practice explanation and Help** — Settings and Help now explain why
  typing is unavailable in Listen and Blurred modes, clarify Local versus Full
  output routing and Practice Direction, and document the full multi-round
  Type-Along flow.

## [1.11.0] - 2026-10-23

### Added

- **Keyboard and Screen-Reader Access** — Every dialog (Settings, Presets,
  Help, Symbols Reference, fullscreen views, mapping editors, emoji editor and
  picker, confirmations) now moves focus inside when opened, keeps Tab within
  it, and returns focus to the control that opened it.
- **Escape closes views** — Escape closes the top dialog and any open Clear,
  Fullscreen or menu popup. In the fullscreen Encoder, Escape first stops an
  active transmission; pressing it again closes the view.
- **Keyboard Settings navigation** — Settings tabs work with Left/Right,
  Home and End. Each card heading is a real button announcing expanded or
  collapsed, separate from its enable switch, which now shows a visible focus
  outline.
- **Fullscreen touch keyer by keyboard** — Hold Space or Enter to key; release
  to stop.
- Descriptive names for icon-only buttons and a visible focus outline across
  the app.

### Changed

- Opening the Clear, Fullscreen or main menu now closes the other two.
- Help documents Escape and the keyboard keyer.

## [1.10.0] - 2026-10-22

### Added

- **Relay Privacy Notices** — The Firebase RTDB Input and Output cards in
  Settings now show a short notice when expanded: the channel name and secret
  together form a database path, not protected credentials; the secret is only
  hidden on screen and may be saved in this browser; and sensitive credentials
  or content should not be used. A link opens the Firebase Help chapter
  directly.
- **Contextual Help Links** — Help can now open at a requested section, so
  other parts of the app can link straight to the relevant chapter.

### Changed

- **Firebase Help** — Chapter 10 no longer describes the channel secret as
  access control. It explains the public browser client, the repository's
  example rules (not verified production rules), on-screen masking and browser
  storage, and that the app does not clean up stored data.
- **README** — The relay description is corrected and developer guidance for
  database rules, validation, quotas, rate limits and old-data cleanup is
  added.

## [1.9.1] - 2026-10-21

### Fixed

- **Clear All Text Areas** — "All text areas" in the main page clear menu now
  also empties the input box in every encoder mode, not only in practice mode.
- **Presets Dialog Buttons** — The close and actions buttons are true 40 px
  circles on touch devices and match the Settings and main page icon buttons.

### Changed

- **Presets Dialog Layout** — The dialog uses the same size as Settings
  (full screen on small phones), the redundant bottom Close button is removed,
  and "Save current setup" and "Import preset file" use the pill style of the
  main page menu, centered and wrapping when space is short.
- **Preset Review** — The dialog title shows the preset name, setting names
  and group titles are colour-coded, and only changed parts of structured
  settings are listed, in collapsible Before and After sections. Simple values
  show Before and After on one line. Saved preset names are highlighted, and
  the delete confirmation no longer repeats the name.

## [1.9.0] - 2026-10-20

### Added

- **Named Presets** — A new Presets dialog in Settings saves the current setup
  under a name (up to 40 characters, case-insensitive), and lets you update a
  preset with the current settings, rename, duplicate, delete, and export it.
  Presets are stored separately from automatic device profiles.
- **Preset File Export and Import** — Presets export to a versioned local JSON
  file that never includes RTDB channel secrets. Importing a file only adds a
  preset; it never changes live settings.
- **Reviewed Apply** — Applying a preset shows a grouped before-and-after
  review, requires separate acknowledgement of each newly enabled or redirected
  hardware or relay route, keeps this browser's RTDB secrets, leaves
  unverifiable device targets unchanged, and does not save the device profile.
  A preset identical to the current setup reports that there is nothing to apply.

### Changed

- **Help** — Configuration chapter now explains presets, file transfer, and
  secret handling.

## [1.8.6] - 2026-10-19

### Changed

- **Settings Save Status** — Settings now distinguishes active, unsaved changes
  from settings saved for the current device profile. Missing profiles and
  browser storage failures are reported without appearing as successful saves.

## [1.8.5] - 2026-10-19

### Added

- **Try Morse First-Use Guide** — Added a dismissible, reopenable guide with a
  safe `CQ TEST` example, external-output confirmation, and clearer audio
  playback guidance. Loading the example selects Send on Enter; the guide is
  available from the top-right menu and hides the Straight-Key Sprite while
  open.

## [1.8.4] - 2026-10-19

### Changed

- **Keyboard Keyer Default** — The keyboard keyer is now enabled by default
  only on non-touch devices.
- **Default Keyboard Mappings** — Removed the default Left/Right Control
  paddle mapping.
- **Farnsworth Default** — Farnsworth timing now applies to received (RX)
  characters by default.
- **Default Prosign Actions** — `<AR>` now clears the screen and `<BK>` starts
  a new paragraph.
- **Audio Status Text** — The stopped-audio message now reads "Audio is
  stopped. Start Audio to begin."

## [1.8.3] - 2026-10-18

### Added

- **Audio Startup Status and Recovery** — The main screen now shows whether
  audio is stopped, starting, running, or failed, with recovery guidance and
  retry cleanup when audio cannot be fully stopped. Microphone permission
  guidance is shown only when microphone or CW input is enabled.

## [1.8.2] - 2026-03-22

### Changed

- **Copy Practice — Local Pipeline Includes Vibration** — The local practice
  pipeline now drives vibration output alongside audio. The pipeline option
  label is renamed from "Local audio only" to "Local audio and vibration".
  Serial, MIDI, and RTDB outputs remain excluded in local mode.
- **Copy Practice — Disabled Textarea Styling** — In Listen Only and Blurred
  feedback modes the encoder input area on the main screen now appears as a
  flat label (no border, box-shadow, or background) instead of a text area,
  discouraging users from trying to click and type in it.
- **Copy Practice — Help Documentation Revised** — Rewrote section 3.5 to
  accurately describe each feedback mode: Listen Only and Blurred provide no
  typed input or scoring (copy by ear only); Type-Along is the only mode with
  real-time typing and per-character LCS scoring via the validate button.
  Fixed incorrect references to "hidden" text (now correctly described as
  blurred), removed false claims about typing and scoring in Listen Only and
  Blurred modes, and updated examples to match actual behaviour.

## [1.8.1] - 2026-03-22

### Fixed

- **MIDI Keyer Stuck Keys on Mobile** — Fixed the iambic keyer getting stuck
  in a repeating dit or dah (or continuous tone) when using MIDI paddle input
  at speeds above ~20 WPM on slower hardware such as mobile phones. Five
  contributing issues were identified and fixed:
  - **Keyer loops run outside Angular zone** — `setTimeout` scheduling in all
    three keyer services (MIDI, keyboard, serial) now runs outside Angular's
    zone via `runOutsideAngular()`, eliminating two full change-detection
    cycles per element. On mobile, this reclaims 20–30 ms of timer budget
    per dit/dah that was previously consumed by change detection.
  - **MIDI stuck-key watchdog** — A watchdog now force-releases any MIDI
    paddle held for more than 5 seconds (physically impossible during normal
    keying). The existing keep-alive timer also scans for stale straight-key
    `activeNotes` entries. This recovers from lost MIDI note-off messages
    caused by USB-OTG flakiness or browser throttling.
  - **Keep-alive handler race guard** — The MIDI keep-alive timer's
    `attachListeners()` call now uses a generation counter so that a stale
    `open().catch()` rejection from a previous cycle cannot null-out a
    freshly attached message handler.
  - **`isSending` note-on/note-off asymmetry** — When a MIDI note-on is
    suppressed by the `isSending` echo gate, the note is now still tracked
    in `activeNotes` (with a `suppressed` flag) so the matching note-off
    correctly cleans up without leaving paddle state stuck.
  - **Per-mapping paddle mode for MIDI keyer** — The MIDI iambic keyer now
    reads the paddle mode from the per-mapping state instead of the global
    setting, matching the keyboard and serial keyer behaviour.

## [1.8.0] - 2026-03-18

### Added

- **Copy Practice Mode** — new encoder mode (`Copy Practice`) for self-study. The
  encoder generates a random sequence, plays it as Morse audio, and the user
  types what they hear. After the round, an LCS-based fuzzy alignment scores
  each character as correct, incorrect, or missed and displays per-character
  colour-coded feedback with an accuracy percentage.
- **Three Content Modes** — random characters (configurable pool of letters,
  digits, and/or punctuation), common words (filterable by length: 3, 4, 5
  letters), and realistic callsigns (built from an international prefix
  database).
- **Three Feedback Modes** — Listen Only (hear first, then type), Blurred
  Reveal (reference text is shown blurred until the round finishes), and
  Type-Along (type in real time as the Morse plays).
- **Pipeline Selector** — Local (audio-only playback, skipping serial, MIDI,
  RTDB, and vibration outputs) or Full (characters flow through all enabled
  outputs just like normal encoder mode).
- **Practice Settings Card** — new card under Settings → Other with controls
  for content mode, group count (1–10), character group size (1–5), character
  pool toggles, word length filter, feedback mode, pipeline, source
  assignment, and optional display name/colour.
- **Fullscreen Practice UI** — the fullscreen encoder view renders a dedicated
  practice panel with reference text, user input field, Start / Pause /
  Resume / Next Round controls, and colour-coded per-character feedback.
- **Practice Service** (`practice.service.ts`) — singleton service managing
  sequence generation, playback state machine, character push from encoder,
  and user-input scoring.
- **Practice Data Files** — `data/practice-words.ts` (common English words)
  and `data/callsign-prefixes.ts` (international callsign prefix database)
  provide content for the words and callsigns practice modes.

### Documentation

- **Help §3.5 — Copy Practice** — New section in the Encoder chapter
  explaining all content modes, feedback modes, pipeline options, settings,
  and fullscreen UI controls with beginner and contest practice examples.
- **README** — Updated feature list to mention Copy Practice mode.

## [1.7.0] - 2026-03-16

### Added

- **Farnsworth Timing** — New setting under Settings → Other that stretches
  the gaps between characters and words while keeping element durations
  (dit/dah) at full speed. Named after Donald R. "Russ" Farnsworth (W6TTB),
  this proven learning technique lowers the effective WPM without slowing
  individual characters.
- **Wordsworth Mode** — Optional variation that stretches only the gaps
  between words, keeping inter-character spacing at the normal character
  speed. Useful for operators who recognise characters instantly but need
  extra time to process whole words.
- **Two Input Modes** — Choose between *Effective WPM* (set a target overall
  speed from 5 WPM up to the encoder WPM) or *Gap Multiplier* (multiply gap
  durations by 1.00× to 10.00×).
- **Applies To** selector — TX Only, RX Only, or Both. TX affects the
  encoder and all keyed outputs (sidetone, serial, MIDI, vibration). RX
  affects local playback of received characters (e.g. from Firebase RTDB).
- **Affected Outputs** — Sidetone, optocoupler, serial DTR/RTS, MIDI note
  output, and vibration. WinKeyer is excluded (hardware-timed).

### Documentation

- **Help §8.5 — Farnsworth / Wordsworth Timing** — New section explaining
  both timing techniques, all controls, affected outputs, and a beginner
  practice example. Subsequent sections renumbered (§8.5–8.7 → §8.6–8.8).

## [1.6.4] - 2026-03-16

### Changed

- **MIDI Output Same-Note Warning** — The MIDI Output edit modal no longer
  blocks saving when dit and dah paddle notes are set to the same value. The
  hard error has been replaced with a non-blocking warning. This allows
  paddle mode with identical notes to emulate a straight-key output through
  the character-based queue — useful for speed re-encoding via the WPM
  override option.

### Fixed

- **MIDI Output Queue Interruption** — Fixed character playback at a slower
  WPM being cut short when the real-time `keyUp()` path released notes held
  by the character queue. The real-time straight-key path (keyDown/keyUp) and
  the character-based queue now track their active notes independently, so
  releasing a physical key no longer aborts a queue element mid-playback.

### Documentation

- **Help §7.4 — Speed Re-Encoding** — New "Speed Re-Encoding (WPM Override)"
  section in the MIDI Output chapter. Describes using paddle mode with same
  or different notes combined with "Override input WPM with local encoder
  WPM" to re-encode incoming morse at a different speed — e.g. keying at
  25 WPM while the MIDI output replays at 12 WPM for slower listeners.

## [1.6.3] - 2026-03-15

### Fixed

- **MIDI Detect When Disabled** — The "Detect" button now acquires MIDI
  access automatically, so it works even when the MIDI Input card is off.
- **MIDI First Note Lost** — Fixed the first MIDI note being silently dropped
  after adding a new mapping, caused by a race between async port opening and
  handler attachment.
- **MIDI Detect With No Mappings** — Detection now works when no MIDI input
  mappings exist yet. Previously all port listeners were removed when the
  mapping list was empty.
- **MIDI Echo Suppression Too Broad** — The per-mapping echo gate exited the
  entire handler instead of skipping to the next mapping, blocking all
  mappings when the first one was muted.
- **Old Profiles Crash on Relay Fields** — Profiles saved before relay
  support could crash on missing `relayInputIndices`. Added migration
  backfill and defensive checks.

## [1.6.2] - 2026-03-15

### Fixed

- **Text Blur Scales with Font Size** — The fullscreen text-blur training
  mode now uses a font-relative blur radius (`0.2em`) instead of a fixed
  `5px`, so blurred text remains illegible even at the maximum 184 px font
  size. A `brightness(1.5)` filter is also applied so the blurred text glows
  rather than dissolving into the dark background.
- **Input Card Name Colour** — Serial Input and MIDI Input card headers now
  show the mapping name in the correct RX/TX foreground colour from the
  fullscreen modal display settings (green for RX, amber for TX by default).
  A per-mapping custom colour still takes priority when set.
- **Fullscreen Auto-Scroll** — The fullscreen decoder and encoder views now
  always scroll to the bottom when new characters arrive, fixing an issue
  where auto-scroll would stop permanently after smooth-scroll animation lag
  caused the distance-from-bottom threshold to be exceeded.
- **MIDI Auto-Detect Channel** — The "Detect" button in the MIDI Input edit
  modal now always updates the channel dropdown to the detected MIDI channel,
  even when a specific channel was already selected. The note hint text below
  each note field now includes the channel as a prefix (e.g. "Ch 3 / C4 (60)").

## [1.6.1] - 2026-03-15

### Added

- **Per-Mapping Input Relay** — MIDI and Serial output mappings now have a
  "Relay from…" multi-select in their edit modal, letting you choose exactly
  which input mappings are forwarded through each output. Only input mappings
  whose source matches the output's forward direction (RX/TX) are shown,
  giving fine-grained control to prevent feedback loops while still allowing
  deliberate relay between separate hardware paths.
- **RTDB Input Relay** — New "Allow input relay" checkbox on the RTDB Output
  card. When enabled, characters received from the RTDB channel are relayed
  back out (useful for multi-site bridging). Automatically disabled when the
  RTDB input and output share the same channel and secret to prevent echo.
- **Suppress Other Inputs** — New per-mapping checkbox (MIDI Output, Serial
  Output, and RTDB Output) that appears when relay sources are selected.
  When enabled, the output only forwards signals from the explicitly chosen
  relay sources — all other input paths are suppressed.

### Fixed

- **MIDI/Serial Feedback Loop Prevention** — The three anti-echo layers
  (input-service muting, decoder output gating, and forwarding-effect
  filtering) now operate per-mapping instead of globally. This fixes feedback
  loops that occurred when relay was enabled globally but multiple mappings
  shared the same physical bus.
- **Relay Index Cleanup** — Deleting a MIDI or Serial input mapping now
  correctly removes and re-indexes relay references in the corresponding
  output mappings, preventing stale or shifted indices.
- **Loop Detection False Positives on Relay** — Characters from
  relay-allowed input paths (MIDI or Serial inputs configured in an output
  mapping's "Relay from…" list) are now excluded from the loop-detection
  input buffer, preventing false-positive loop suppression when the
  repeated sequence is intentional relay traffic.

### Changed

- **Mapping Conflict Detection Downgraded to Warning** — MIDI Output and
  Serial Output edit modals no longer block saving when two mappings share
  the same note/device/channel (MIDI) or port/pin (Serial). The check is now
  a non-blocking yellow warning, since overlapping mappings are valid when
  they fire under different conditions (e.g. different forward directions or
  relay sources with "Suppress other inputs" enabled).

## [1.6.0] - 2026-03-14

### Added

- **Keyboard Encoder Input Settings** — The keyboard encoder (typed text) is
  now a configurable input source in Settings → Inputs. Assign it to RX or TX
  (default: TX), and optionally tag it with a display name and colour for
  conversation views and Firebase RTDB forwarding. The encoder source setting
  controls which output forward filters (serial, opto, sidetone, vibration,
  MIDI, WinKeyer, RTDB) carry the signal. Other services that use encoder
  functionality (MIDI out, serial out, WinKeyer, RTDB input) remain
  independent of encoder name/colour settings.
- **Straight-Key Sprite as Input** — The straight-key sprite button has been
  moved from Settings → Other to Settings → Inputs and now has its own
  independent RX/TX source, display name, and colour settings — no longer
  inheriting from the touch keyer. Positioned after Touch Keyer in the
  inputs list.
- **Sprite Encoder Animation Trigger** — New "Keyboard encoder" checkbox in
  the sprite animation sources. When enabled, the sprite visually animates
  (depresses) for each dit/dah the encoder plays back. Trigger list reordered
  to: Keyboard key, Keyboard encoder, Mouse key, MIDI key, Serial key, Mic
  key (touch keyer removed since sprite is not visible in fullscreen).

### Changed

- **Swipe Gesture Guard** — Tab-switching swipe gestures in the settings
  modal are now disabled on non-touch devices, preventing accidental tab
  changes from trackpad horizontal scrolling.
- **RTDB Output Card** — Removed the note stating that the encoder has no
  input-specific tagging, since the encoder now supports name and colour.
- **Main Screen Reveal Button** — The blur-reveal eye button on the main
  screen now matches the fullscreen modal's eye button in size (44×44px) and
  icon dimensions (24×24 SVG) for consistent appearance on mobile.
- **Fullscreen Encoder Keyboard Button** — The virtual keyboard toggle
  button in the fullscreen encoder view has been resized from 52×52px to
  44×44px to match the reveal button, ensuring consistent button sizing.
- **Fullscreen Expand Button** — Replaced the Unicode ⛶ character (which
  rendered as a dot on many mobile fonts) with a proper SVG maximize icon
  for reliable cross-platform display.

## [1.5.0] - 2026-03-14

### Added

- **Text Blurring (Training Mode)** — New setting under Settings → Other that
  blurs decoded text so you can practice reading Morse by ear without
  accidentally seeing the answer. Configurable to blur RX only, TX only, or
  both directions. A floating eye button in the text area acts as a momentary
  reveal switch — press and hold to unblur with a 250 ms animated transition.
  Works in both the main screen parchment view and fullscreen decoder/encoder
  views. Name tags remain visible; only the text content is blurred. Text
  colour is preserved through the blur effect.
- **Inline Port Granting** — All serial port dropdowns (WinKeyer, Serial Input
  edit modal, Serial Output edit modal) now include a `+ Add serial port…`
  option directly in the select box. Selecting it opens the browser's port
  permission dialog without needing to navigate to a different service's
  settings first.

### Changed

- **WinKeyer Port Selection** — Removed the separate "Add Serial Port" and
  "Refresh" buttons. Port list auto-refreshes when the card is expanded.
  Port granting is now inline via the dropdown's `+ Add serial port…` option.
- **WinKeyer Auto-Connect** — WinKeyer now auto-connects on page load when
  previously enabled (matching the serial output service's behaviour) and
  retries with increasing delays (0, 500, 1500, 3000 ms) to handle late
  USB enumeration.
- **WinKeyer Reconnect on Replug** — Fixed reconnection when unplugging and
  replugging the USB cable. The service now properly closes stale connections
  before reconnecting and uses the same retry-with-backoff strategy as the
  serial output service.
- **Serial Reconnect VID/PID Matching** — WinKeyer and serial output
  services now remember each port's USB VID/PID on connection. When a port
  reappears at a different index after re-plug, the app finds it by VID/PID
  and updates the stored index automatically. Note: whether the browser
  remembers a previously granted port after disconnect depends on the
  device's USB descriptor; some budget USB-serial chipsets without unique
  serial numbers may require re-granting the port via the
  `+ Add serial port…` dropdown option.

## [1.4.0] - 2026-03-14

### Added

- **Input Name & Colour Tagging** — Mouse Keyer, Touch Keyer, CW Tone
  Detector, and Straight Key via Mic now support optional **Name** and
  **Colour** fields, matching the existing pattern in Keyboard, MIDI, and
  Serial inputs. When a name is set, switching between inputs triggers a
  line break in conversation views. Colour overrides the default RX/TX
  colour in fullscreen views.
- **Firebase RTDB Output Colour** — RTDB output can now optionally send a
  colour (`col` parameter) alongside each character. Remote listeners
  display this colour in their fullscreen views.
- **RTDB Name & Colour Override Checkboxes** — Two new checkboxes on the
  RTDB Output card control whether the RTDB output name and colour always
  override input-specific tags, or serve as fallbacks when no input-specific
  tag is defined.
- **Firebase RTDB Input Name & Colour Override** — RTDB input now supports
  optional override fields for both name and colour. When set, they replace
  the incoming sender's tag; when empty, the remote sender's name/colour is
  preserved.
- **RTDB Echo Suppression for Input-Specific Names** — The echo filter now
  tracks all names sent (including input-specific names), preventing echoes
  when multiple named inputs are forwarded through the same RTDB channel.

### Changed

- **RTDB Mandatory Fields** — Channel Name, Channel Secret, and Name are now
  mandatory for RTDB Output. Channel Name and Channel Secret are mandatory
  for RTDB Input. Fields show a red asterisk and red label/border when
  empty. Enabling the toggle is blocked with an error message until all
  required fields are filled. Clearing a required field while enabled
  auto-disables the service.

## [1.3.0] - 2026-03-14

### Added

- **Serial Input Multi-Mapping** — Serial input now supports multiple
  independent mappings in a table-based interface, mirroring the MIDI input
  pattern. Each mapping has its own serial port, mode (straight key or
  paddle), pin assignments, poll interval, debounce, decoder source (RX/TX),
  invert, reverse paddles, and paddle mode (Iambic B/A, Ultimatic, Single
  Lever). Add, edit, or remove mappings freely via the new edit modal.
  Each mapping runs its own independent iambic keyer, completely independent
  of the keyboard/mouse/touch keyer. Default mapping: straight key on DSR,
  paddle on CTS/DCD.
- **Serial Input Name & Colour** — Each serial input mapping can now have an
  optional **Name** (e.g. a callsign) and **Colour**, enabling multi-user
  conversation views where each operator's decoded text appears on separate
  colour-coded lines in the fullscreen display — same as MIDI and keyboard
  input.
- **Serial Output Multi-Mapping** — Serial output now supports multiple
  independent mappings in a table-based interface, mirroring the MIDI output
  pattern. Each mapping has its own serial port, output pin (DTR or RTS),
  invert setting, and **per-mapping forward selector** (TX only, RX only, or
  Both). Multiple mappings can target different ports or different pins on
  the same port. Add, edit, or remove mappings via the new edit modal.
- **Serial Input Edit Modal** — New dedicated edit modal for configuring
  serial input mappings, with port selection, mode/pin pickers, live signal
  LED indicators, polling/debounce settings, name/colour fields, and
  estimated maximum WPM display.
- **Serial Output Edit Modal** — New dedicated edit modal for configuring
  serial output mappings, with port selection, pin picker, invert toggle,
  forward selector, and test button.
- **Per-Entry Connectivity Icons (Serial & MIDI)** — Each mapping row in the
  Serial Input, Serial Output, MIDI Input, and MIDI Output cards now shows a
  per-entry connectivity icon (connected/disconnected) matching the card
  header icon style. This replaces the text-based "✔ Connected" / "✖ Not
  connected" status that was previously shown at the bottom of MIDI cards.
- **Silent Port-Already-Open Handling** — When a serial port is already open
  (e.g. from a previous connection), both Serial Input and Serial Output now
  silently adopt the port instead of showing an error. Serial Input checks
  for output port sharing (piggyback) or adopts the port as owned. Serial
  Output adopts the port, registers a disconnect handler, and adds it to
  the open ports map.

### Changed

- **Serial Output Architecture** — Replaced scalar serial output settings
  (`serialPortIndex`, `serialPin`, `serialInvert`, `serialForward`) with a
  `serialOutputMappings` array of `SerialOutputMapping` objects. The service
  now manages multiple open ports via an `openPorts` signal
  (Map&lt;number,&nbsp;PortState&gt;) with per-mapping key state and holdoff
  timers.
- **Serial Input Architecture** — Replaced scalar serial input settings with
  a `serialInputMappings` array of `SerialInputMapping` objects. The service
  manages multiple ports with per-mapping independent iambic keyers and
  signal polling.
- **Serial Port Sharing** — Serial Input now piggybacks on Serial Output via
  `SerialKeyOutputService.getOpenPort(portIndex)` (was `openPort()`), and
  watches the `openPorts()` signal for reactivity. Deferral logic checks
  `serialOutputMappings.some(m => m.enabled && m.portIndex === portIndex)`.
- **Serial Output Holdoff** — The 30 ms `isSending` holdoff is now tracked
  per mapping, so mappings on different ports operate independently.
- **Mouse Keyer Paddle Mode** — Added `mousePaddleMode` and
  `touchPaddleMode` settings with a UI selector.

### Fixed

- **Serial Input Name/Colour Not Showing in Fullscreen** — Fixed all six
  `decoder.onKeyDown`/`onKeyUp` call sites in `SerialKeyInputService` to
  pass `name` and `color` from the mapping, so named serial input mappings
  now appear correctly in the fullscreen conversation views.

---

## [1.2.0] - 2026-03-13

### Added

- **Keyboard Keyer Multi-Mapping** — The keyboard keyer now supports multiple
  independent mappings in a table-based interface, mirroring the MIDI input
  pattern. Each mapping has its own mode (straight key or paddle), key
  bindings, decoder source (RX/TX), reverse paddles toggle, paddle mode
  (Iambic B/A, Ultimatic, Single Lever), and optional Name and Colour.
  Add, edit, duplicate, reorder, or remove mappings freely. Default mappings:
  Space as straight key (TX), `[`/`]` as Iambic B paddles (TX), and
  Left Ctrl/Right Ctrl as Iambic B paddles (TX).
- **Per-Mapping Paddle Mode (Keyboard)** — Each keyboard paddle mapping now
  carries its own paddle mode, replacing the previous shared setting. This
  allows different keyer behaviours per mapping (e.g. one mapping in Iambic B
  and another in Ultimatic).
- **Keyboard Keyer Name & Colour** — Each keyboard mapping can now have an
  optional Name and Colour, enabling multi-user conversation views where each
  operator's decoded text appears on separate colour-coded lines in the
  fullscreen display — same as MIDI input.
- **Per-Mapping Keyer Loops (Keyboard & MIDI)** — Each keyboard and MIDI
  paddle mapping now runs its own independent iambic keyer engine with
  separate state, timing, and decoder pipeline. Previously, all keyboard
  paddle mappings shared a single decoder pipeline, which could cause
  output ref-count leaks and stuck audio when two mappings overlapped.
- **Modifier Key Combo Detection** — When a mapped modifier key (Ctrl, Alt,
  Shift, Meta) is involved in a simultaneous multi-key press, the browser may
  swallow `keyup` events for one of the keys. The keyer now detects these
  stuck states by cross-checking keyboard event modifier flags on every
  key release, and automatically releases any stranded paddle or straight-key
  state — preventing the continuous-tone bug that occurred when pressing e.g.
  `[` and Ctrl simultaneously.

### Changed

- **Keyboard Keyer Settings UI** — The single key-binding buttons have been
  replaced by a mapping table with enable checkbox, name, mode, key summary,
  source badge, reverse indicator, and paddle mode label. An edit modal
  (matching MIDI input's pattern) provides the full configuration for each
  mapping.
- **Independent Decoder Pipelines** — Keyboard paddle mappings now use indexed
  input paths (`keyboardPaddle:0`, `keyboardPaddle:1`, …) and MIDI mappings
  use indexed paths (`midiPaddle:0`, `midiStraightKey:0`, …) so each mapping
  gets its own independent decoder pipeline. This prevents ref-count leaks
  in shared audio/serial/vibration/MIDI output when multiple mappings overlap.

### Fixed

- **Stuck Continuous Tone** — Fixed a bug where pressing keys from two
  different keyboard paddle mappings simultaneously (e.g. `[` and Right Ctrl)
  caused a permanent continuous tone that persisted even after all keys were
  released. Root cause: all keyboard paddle mappings shared a single decoder
  pipeline (`keyboardPaddle`), so overlapping `onKeyDown`/`onKeyUp` calls
  leaked the audio output ref count. Now each mapping has its own pipeline.
- **Modifier Key `keyup` Not Firing** — Added active detection of stuck
  modifier keys via `KeyboardEvent` flag cross-checks and a `window.blur`
  handler, so lost `keyup` events for Ctrl, Alt, Shift, and Meta no longer
  leave paddle or straight-key state permanently stuck.

---

## [1.1.0] - 2026-03-11

### Added — Application

- **MIDI Input Multi-Mapping** — MIDI input now supports multiple independent
  mappings in a table-based interface. Each mapping has its own device,
  channel, mode (straight key or paddle), note assignment, decoder source
  (RX/TX), and reverse-paddles toggle. Add, edit, duplicate, reorder, or
  remove mappings freely. The previous single-mapping MIDI input has been
  replaced by a configurable mapping table with an edit modal for each row.
  Default mappings: straight key on note C4 (60) and paddle on D4/E4
  (62/64), both on channel 1 (omni).
- **MIDI Input Name & Colour** — Each MIDI input mapping can now have an
  optional **Name** (e.g. a callsign) and **Colour** (CSS colour string).
  When a name is set, it triggers automatic line breaks in the fullscreen
  conversation views — the name appears as a prefix (like Firebase RTDB
  user names), and the text is rendered in the chosen colour instead of the
  default RX/TX colour. This enables **multi-user conversations** where
  several operators key into the same app instance via separate MIDI
  devices, and each operator's text appears on its own colour-coded line
  in the fullscreen decoder/encoder views.
- **MIDI Output Multi-Mapping** — MIDI output now supports multiple
  independent mappings in the same table + edit modal pattern as MIDI
  input. Each mapping has its own device, channel, mode (straight key or
  paddle), note assignment, and **per-mapping forward selector** (TX only,
  RX only, or Both). Default mappings: straight key on G♯5 (80) and
  paddle on A♯5/C6 (82/84), both on channel 1, forward TX.
- **MIDI Output Paddle Mode for Local Keyers** — Keyboard, mouse, and
  touch keyer inputs now correctly drive MIDI output paddle-mode mappings
  via the character-based playback path. Previously, local keyer inputs
  only fired straight-key MIDI output notes in real time; paddle-mode
  mappings were skipped. The fix passes a `paddleOnly` flag through the
  forwarding chain so that paddle mappings receive decoded characters
  while straight-key mappings continue to fire in real time without
  double-firing.
- **MIDI Device Enumeration When Disabled** — Both MIDI Input and MIDI
  Output cards now enumerate available MIDI devices for the device
  dropdown even when the respective feature is disabled, making
  configuration easier before enabling.

### Changed — Application

- **MIDI Output Notes Updated** — Default MIDI output note assignments have
  changed from F♯4/G♯4/A♯4 (66/68/70) to G♯5/A♯5/C6 (80/82/84) to match
  the updated Arduino sketch pin assignments. Existing saved profiles are
  not affected — only new profiles or factory resets use the new defaults.
- **Firebase RTDB Field Rename** — The `userName` field has been renamed to
  `name` and `rtdbOutputUserName` to `rtdbOutputName` throughout the
  codebase and Firebase protocol for consistency.
- **Settings Tab Reorder** — The Inputs tab now appears before Outputs in the
  settings modal (previously Outputs was first).
- **Audio Output Card Renamed** — "Audio Output" renamed to "Audio Key
  Output" for clarity.

### Added — Arduino Sketches (v1.1.0)

- **16 Configurable Pins** — Both the ATmega32U4 and nRF52840 sketches now
  expose all 16 usable GPIO pins as individually configurable slots, each
  with a direction (input/output), MIDI channel, and MIDI note. The previous
  3-input / 3-output fixed assignment has been replaced by a fully
  table-driven configuration at the top of each sketch.
- **Dual MIDI Channels** — Pins are split across MIDI channel 1 (pins 1–5
  and 11–13) and channel 2 (pins 6–10 and 14–16), allowing logical grouping
  of inputs and outputs.
- **Configurable Debounce** — A `DEBOUNCE_MS` constant (default 5 ms)
  replaces the hardcoded debounce, allowing easy tuning for different
  switch types.
- **Configurable Velocity** — A `MIDI_VELOCITY` constant (default 127)
  is now exposed for easy adjustment.

### Changed — Arduino Sketches (v1.1.0)

- **Output Pin Numbers Changed** — Output pins have moved from
  **5, 6, 7** (GPIO) to **14, 15, A0** (ATmega32U4) / **P1.11, P1.13,
  P0.02** (nRF52840). The physical pin positions on the board are now
  pins 11–16 instead of pins 4–6.
- **Output MIDI Notes Changed** — Output notes have changed from
  F♯4/G♯4/A♯4 (66/68/70) to G♯5/A♯5/C6 (80/82/84) on channel 1, with
  three additional outputs on D6/E6/F♯6 (86/88/90) on channel 2.
- **Input MIDI Notes Changed** — Input notes have expanded from
  C4/D4/E4 (60/62/64) on channel 1 to ten inputs spanning
  C4–F♯5 (60–78) across channels 1 and 2.

### ⚠️ Arduino Sketch Compatibility

> **Breaking change for output wiring.** If you are upgrading from the
> v1.0.0 Arduino sketch, **input wiring on pins 2, 3, and 4 will continue
> to work** — these pins remain inputs with the same MIDI notes (60, 62,
> 64). However, **output wiring must be moved** from the old pins (5, 6, 7)
> to the new pins (14, 15, A0 on ATmega32U4 / the corresponding nRF52840
> GPIOs). The MIDI output notes have also changed from 66/68/70 to
> 80/82/84, so **MIDI Output mappings in Morse Code Studio must be
> updated** to match (new profiles already use the correct defaults).
>
> **Reprogramming the Arduino is required.** Upload the new v1.1.0 sketch,
> then rewire output connections to the new pin positions.

---

## [1.0.0] - 2026-03-08

First official public release of Morse Code Studio as an open-source project under the CC0-1.0 Universal license.

### Features

- **Real-Time CW Decoding** — Decodes incoming Morse code from audio via
  Goertzel-based tone detection with dual RX/TX calibration pools.
- **Text-to-Morse Encoding** — Converts typed text into precisely timed Morse
  audio with "Send on Enter" and "Live" input modes.
- **Five Keyer Modes** — Straight key, Iambic A, Iambic B, Ultimatic, and
  Single Lever with full dit/dah memory and reverse paddles.
- **Multiple Input Methods** — Arduino MIDI paddle, USB-serial adapter
  (DSR/CTS/DCD/RI), computer keyboard, mouse, and touchscreen.
- **Multiple Output Methods** — Arduino MIDI optocoupler, sound card
  optocoupler (DC/AC), USB-serial adapter (DTR/RTS), and WinKeyer.
- **Firebase RTDB Relay** — Real-time Morse relay between app instances over
  the internet with per-character WPM and callsign-prefixed conversation view.
- **Fullscreen Display** — Customisable decoded/encoded text display with
  adjustable letter size, colours, and RX/TX colour tagging.
- **Prosign Actions & Emoji Mappings** — Configurable prosign-triggered actions
  and Morse-to-emoji substitutions.
- **Progressive Web App** — Installable on desktop and mobile with offline
  caching via Angular service worker.
- **Haptic Vibration** — Vibrates in sync with the sidetone (Android).
- **Screen Wake Lock** — Prevents screen lock during operation.

For pre-release development history, see [PRE-RELEASE-CHANGELOG.md](PRE-RELEASE-CHANGELOG.md).
