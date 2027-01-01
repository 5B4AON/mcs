# Store deployment

Morse Code Studio is a web app on Firebase Hosting. The Google Play app is a thin Android wrapper (a Trusted Web Activity) that opens the same site, `https://morse-code-studio.web.app`.

The Microsoft Store is not covered here; it is separate work in [#149](https://github.com/5B4AON/mcs/issues/149).

## Which release do I need?

| | Web release | Wrapper release |
|---|---|---|
| When | Any change to the app itself | Only when the Android shell changes: icon, name, colours, minimum or target Android version, Bubblewrap version |
| How | `npm run build`, then the owner deploys to Firebase | New `.aab` uploaded to Play Console: [bump-up-play-store-version.md](../bump-up-play-store-version.md) |
| Reaches users | At their next start or when they tap **Update now**, on the web and in the Play app | Through a Play update, after Google's review |
| Version | `package.json`, `package-lock.json` and `src/app/version.ts`, kept in sync | `appVersionCode` / `appVersionName` in `android-wrapper/twa-manifest.json`, independent of the web version |

Almost every release is a web release.

## Documents

| Document | Use it for |
|---|---|
| [android-play-store.md](android-play-store.md) | Publishing to production, checks after a release, what to do when something goes wrong |
| [google-play-app-content.md](google-play-app-content.md) | Answers to the Play forms (Data safety, content rating, target audience) and the reasons |
| [google-play-listing.md](google-play-listing.md) | Listing text, graphics, screenshots, alt text and video |
| [bump-up-play-store-version.md](../bump-up-play-store-version.md) | Short steps to build and upload a new `.aab` |
| [android-build-log.md](../../android-wrapper/docs/android-build-log.md) | How the wrapper, signing, Play account and closed test were set up, to rebuild from scratch |

## Keep in step with the app

Check these whenever a web release adds a feature that uses a new permission, stores something new or contacts another server:

1. [`public/privacy.html`](../../public/privacy.html), including its date.
2. [google-play-app-content.md](google-play-app-content.md), and the forms in Play Console if an answer changes.
3. The listing text and screenshots, if they no longer match the app.

## Never in the repository

Passwords, the upload keystore, `.aab` and `.apk` files, and personal account or identity details. The keystore is in `~/keys/`, with a copy in the owner's password manager. Signing certificate fingerprints are public and may be recorded.
