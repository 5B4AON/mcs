# Google Play listing

The English (UK) listing text, graphics, screenshots and video, and the rules they have to meet. Nothing here publishes anything: the owner copies the text and uploads the files in Play Console under **Grow users → Store presence → Main store listing**.

Last checked against the app: 1 January 2027, web version 2.38.0.

## Text

The copy is in `store/listing/en-GB/`:

| File | Limit |
|---|---|
| `title.txt` | 30 characters |
| `short-description.txt` | 80 characters |
| `full-description.txt` | 4,000 characters |
| `release-notes.txt` | 500 characters; pasted into the release, not the listing |

Check all claims against the app and the [privacy policy](https://morse-code-studio.web.app/privacy.html) before copying them into Play Console. In particular, do not promise USB-serial or WinKeyer support on Android; the app disables those features there. MIDI availability depends on the browser and device.

## Graphics

The files are in `store/images/play/`.

| Asset | File | Play requirement | Alt text |
|---|---|---|---|
| App icon | `app-icon.png` (from `store/images/source/icon-maskable.svg`) | 512×512, 32-bit PNG with alpha, at most 1 MB | Gold Morse dots and dashes on a navy square |
| Feature graphic | `feature-graphic.png` (from `feature-graphic.svg`) | 1024×500, JPEG or 24-bit PNG with no alpha | Morse Code Studio name and the letters MCS in Morse beside an open pocket watch on old telegram forms |

The feature graphic was redesigned on 14 December 2026 from the opening frame of the video. Keep important content near the centre, and avoid store badges, pricing, rankings, testimonials, time-sensitive claims and device mockups.

Play Console's [AI asset declaration](https://support.google.com/googleplay/android-developer/answer/17262077?hl=en-GB) is made per asset. The owner declared the app icon as AI-generated on 9 November 2026, and the redesigned feature graphic and the preview video on 1 January 2027. The screenshots are genuine captures with ordinary crops. Make the declaration again whenever one of these is replaced.

## Phone screenshots

Screenshots must show the real app. Do not create, redraw or composite app screens. Capture them on the owner's phone from the installed app, and review each image for legibility, private information and current UI.

Play accepts up to eight phone screenshots. The files in `store/images/play/screenshots/` are numbered by priority: upload 01 to 08 in that order. Play Console fills in the file name as the alt text, so replace it with the text below for each one.

| Order | File | Alt text |
|---|---|---|
| 1 | `01-main-screen.png` | Main screen with decoded text on ruled paper, a box for typing and a large on-screen Morse key. |
| 2 | `02-copy-practice-koch.png` | Copy practice, Koch lesson 1: the new letters K and M with their dots and dashes. |
| 3 | `03-audio-decoder.png` | Audio Decoder listening for Morse, with a live signal scope above the decoded text. |
| 4 | `04-send-practice-ebook.png` | Send practice with an e-book: the letter to key next is highlighted, with its dots and dashes below. |
| 5 | `05-discover-key-and-paddle.png` | Discover Morse code tour: try a straight key and a paddle and hear the letter K from each. |
| 6 | `06-fullscreen-conversation.png` | Full-screen Morse conversation with each sender in a different colour. |
| 7 | `07-lens.png` | Lens view showing one large letter R with its dots and dashes. |
| 8 | `08-setup-wizard.png` | Setup Wizard with goals for discovering, learning, typing, keying, practising and teaching Morse. |

Alternatives, not uploaded: 09 Vintage look, 10 Symbols reference, 11 Morse speeds, 12 and 13 Discover steps, 14 Prosign actions, 15 Emoji mapping, 16 Help search, 17 Video Decoder. Screenshot 17 predates the camera changes in 2.37.0; capture it again before using it.

All are 1080×2160 (2:1) 24-bit PNG without alpha, cropped without stretching so that the longer side is no more than twice the shorter. They meet Play's limits. They are not the exact 9:16 that Play asks for in some recommendation placements; that affects promotion only, not the listing.

Do not expose relay channel details, secrets, other people's callsigns or notifications. Alt text is limited to 140 characters.

## Video

`store/videos/morse-code-studio-30s.mp4`: 30 seconds, 1080×1920, 30 fps. Play does not accept a video file; it takes one YouTube link (a plain video link, not a playlist, and no time codes). The listing uses <https://youtube.com/shorts/hdrBH_d8zuQ>. When a video is set, the feature graphic is its cover image.

## History

- 9 November 2026: first listing saved, published as part of the Alpha closed test.
- 14 December 2026: new short and full descriptions, 17 new screenshots, a redesigned feature graphic and the 30-second video prepared in the repository.
- 1 January 2027: checked before the production release. The privacy paragraph of the full description now mentions the camera. The updated listing was published the same day, together with the first production release.
