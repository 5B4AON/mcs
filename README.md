<h1><img src="public/favicon.svg" alt="" width="36" style="vertical-align: middle;">&nbsp; Morse Code Studio</h1>

[![License: CC0-1.0](https://img.shields.io/badge/License-CC0_1.0-lightgrey.svg)](LICENSE)
[![Live App](https://img.shields.io/badge/Live_App-morse--code--studio.web.app-green)](https://morse-code-studio.web.app/)
[![Google Play](https://img.shields.io/badge/Google_Play-Android_app-green)](https://play.google.com/store/apps/details?id=app.web.morse_code_studio)
[![Changelog](https://img.shields.io/badge/Changelog-CHANGELOG.md-orange)](CHANGELOG.md)

A browser-based Morse code (CW) encoder, decoder and keyer built with Angular 19. It runs entirely in the browser, with no installation and no backend, and works from a phone to a desktop. Connect a key or paddle and the decoded text appears instantly in a full-screen conversation, ideal for training, demonstrations and events that promote Morse.

**Try it:** <https://morse-code-studio.web.app/> &nbsp;·&nbsp; **Android app:** [Google Play](https://play.google.com/store/apps/details?id=app.web.morse_code_studio) &nbsp;·&nbsp; **Full documentation:** the **Help** button in the app's menu.

## Features

**Send**
- **Encoder** — type text and hear it as precisely timed Morse, sent on Enter or live as you type.
- **Keyers** — straight key, Iambic A, Iambic B, Ultimatic and Single Lever, from the keyboard, mouse, touch screen (full screen and an on-screen key or paddles), an Arduino MIDI interface, a USB-serial adapter or a headset button.

**Receive**
- **Audio Decoder** — decodes Morse from a radio's audio, a microphone or a recorded audio file. It finds tone and speed by itself and shows a live scope.
- **Video Decoder** — decodes Morse from a blinking light the camera sees (a signal lamp or flashlight), with the same self-learning decoder, a viewfinder, zoom and an adjustable detection circle.
- **Separate RX and TX speed tracking** — your sending speed and the other station's never interfere.
- **Full-screen conversation and Lens** — received and sent text in one view with your choice of font, size and colours. Lens shows one large character at a time with its dots and dashes.
- **Save text** — save the on-screen text to a file.

**Key your radio and give feedback**
- **Outputs** — Arduino MIDI optocoupler, USB-serial (DTR/RTS) or K1EL WinKeyer keying, plus a speaker sidetone, phone vibration and a flashlight (rear LED or whole-screen flash).
- **Signal routing** — every input and output can be assigned to RX, TX or both, and loop detection prevents feedback.

**Online relay**
- Relay Morse between two or more devices in real time over the internet using Firebase Realtime Database.

**Learn and teach**
- **Copy Practice and Send Practice** — random characters, words, callsigns or Koch lessons, scored with instant feedback.
- **E-book practice** — read or key a book (text, Markdown, web page or EPUB).
- **Learning aids** — Farnsworth timing, text blurring, replay, lesson help and an optional start countdown.
- **Teach wizard** — a ready-to-run setup for classes, demonstrations and stands.

**Setup**
- **Setup Wizard** — pick a goal and a guided flow sets everything up, with a review before anything changes.
- **Presets and device profiles** — save, export and import named setups; settings are also remembered per device.
- **Keyboard shortcuts** — optional, off by default: map key combinations (Alt+key by default) to switching screens, Vintage look, text size, speeds, replay and clear.

**Everywhere**
- **Installable and offline** — a Progressive Web App for desktop, Android and iPhone, with update checks.
- **Accessible** — keyboard, touch and screen-reader friendly controls.

## Connecting Your Key and Radio

| Interface | Input | Output | Notes |
|-----------|:-----:|:------:|-------|
| **Arduino MIDI** (recommended) | ✔ | ✔ | One USB cable for paddles and optocoupler keying. Works in the background. Sketches and wiring diagrams are in [`arduino/`](arduino/) (see the [Arduino README](arduino/README.md)). |
| **USB-serial adapter** | ✔ | ✔ | Inexpensive. Input via DSR/CTS/DCD/RI, output via DTR/RTS. Desktop Chrome or Edge only. |
| **WinKeyer** (K1EL) | | ✔ | Hardware-timed keying over a serial port. |
| **Keyboard, mouse, touch** | ✔ | | No hardware needed; the browser tab must be in focus. |
| **Sound card** | ✔ | ✔ | Feeds the Audio Decoder and plays the sidetone. |

## Getting Started

1. Open the app in **Chrome** or **Edge** for full feature support (Web Serial and Web MIDI).
2. New to Morse? On your first visit a card under the paper offers **Take the tour**, which opens **Discover Morse code** (a short listening tour) and leads on to **Learn Morse code** (try your first two letters and set up Koch Copy Practice, which is kept between visits). Or just type your name and press Enter: the sound turns on by itself. No radio or microphone needed. The other **Setup Wizard** goals take you directly to guided setup.
3. Use **Settings** for anything the wizard does not cover, and **Save** to keep the configuration for this device.
4. Press **Help** (or <kbd>F1</kbd>) for the full documentation, including wiring diagrams and worked examples.

## Browser Compatibility

| Browser | Supported | Notes |
|---------|-----------|-------|
| Chrome  | Yes | Full support including Web Serial and Web MIDI |
| Edge    | Yes | Full support including Web Serial and Web MIDI |
| Firefox | Partial | No Web Serial or Web MIDI |
| Safari  | Partial | No Web Serial or Web MIDI |
| Chrome on iPhone | Partial | Uses Apple's WebKit, so it behaves like Safari. Install the full-screen app from Safari. See Help → Reference → Using Morse Code Studio on iPhone |

## AI-Generation Notice
This project includes content that was **fully or partially generated with AI tools** (GitHub Copilot). 

Some files may have been **edited, curated, or integrated by humans**, while others may be largely machine-generated.
The project includes `.github/copilot-instructions.md` as an aid to others who may use GitHub Copilot on the codebase.

Development followed an **AI-assisted, human-led** methodology where human creativity directed the architecture, system design, and hardware integration, while GitHub Copilot accelerated implementation and troubleshooting.  
This approach compressed the development lifecycle from months into approximately 100 hours, enabling rapid iteration and extensive cross-device testing without sacrificing robust architecture or maintainability.  
By shifting focus from boilerplate coding to high-level engineering — such as complex signals processing and loop detection — AI assistance made exploring new concepts faster, testing easier, and continuous refinement almost effortless *(31 iterations in PRE-RELEASE-CHANGELOG)*.


## Development

```bash
npm install
ng serve
```

Navigate to `http://localhost:4200/`. The app reloads automatically on source changes.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to submit issues, feature requests, and pull requests.

## Security

To report a security vulnerability, please see [SECURITY.md](SECURITY.md).

### Firebase RTDB project-owner guidance

The app connects to Firebase Realtime Database from a public browser client. The repository's example rules allow anonymous reads and writes; they are examples only and do not establish the rules used by a deployed project. Review the actual project's rules before enabling relay.

The channel name and secret form a database path, not an authentication or privacy boundary. Configure and review restrictive database rules and data validation in Firebase, and quotas, rate limits, and old-data cleanup in Firebase or related infrastructure. The app does not enforce these protections or limits, and it does not automatically clean up stored channel data.

## License
To maximize freedom for downstream users, and because portions of AI-generated material may not be eligible for copyright protection in some jurisdictions, we dedicate this project to the **public domain** using **CC0 1.0 Universal**. 

If any rights do exist, we **waive them** to the fullest extent permitted by law.

<a href="https://github.com/5B4AON/mcs">Morse Code Studio</a> is marked <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a><img src="https://mirrors.creativecommons.org/presskit/icons/cc.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;"><img src="https://mirrors.creativecommons.org/presskit/icons/zero.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;">
 — see [LICENSE](LICENSE) for details.  


### Third‑Party Licenses (Angular & npm Dependencies)

This project uses the Angular framework and various npm packages, many of which are licensed under the **MIT License**, which requires preserving their original copyright and license notices in distributed builds. 

During a production build, Angular extracts all dependency license texts into:
`dist/3rdpartylicenses.txt`

This is enabled by setting `"extractLicenses": true` in `angular.json`, which is the recommended way to ensure all license obligations are met.

### Third‑Party Fonts

The fullscreen view bundles five fonts, self-hosted through [Fontsource](https://fontsource.org/): Courier Prime, Merriweather, Atkinson Hyperlegible and B612 Mono are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/), and Special Elite under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). Each package's license file is kept in `node_modules/@fontsource/` and is part of `dist/3rdpartylicenses.txt`.
