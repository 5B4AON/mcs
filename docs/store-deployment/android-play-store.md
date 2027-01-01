# Google Play: production release

How to publish Morse Code Studio to everyone on Google Play. For the setup that came before this (wrapper, signing, account, closed test), see the [Android build log](../../android-wrapper/docs/android-build-log.md).

Status: the app has been [public on Google Play](https://play.google.com/store/apps/details?id=app.web.morse_code_studio) since 1 January 2027 (version code 5, all countries).

## First production release

These are the steps followed on 1 January 2027, kept as the record. No new build was needed: version code **5** was already in the closed test.

### 1. Before opening Play Console

1. Deploy the site to Firebase if `public/privacy.html` has changed.
2. Open <https://morse-code-studio.web.app/privacy.html> and check the date at the top.

### 2. Check the forms

**Policy and programs → App content.** Nothing should be waiting for action. Compare the Data safety answers with [google-play-app-content.md](google-play-app-content.md).

### 3. Check the listing

**Grow users → Store presence → Main store listing.** Compare it with [google-play-listing.md](google-play-listing.md):

- Title, short description and full description match the files in `store/listing/en-GB/`.
- The app icon, the feature graphic and screenshots 01 to 08 are the current ones, in order, with alt text. Play Console fills in the file name as alt text; replace it.
- The AI asset declaration is right for the app icon, the feature graphic and the preview video. It is made per asset, so check it after replacing one.
- The preview video, if used, is a plain YouTube link.

Save any changes.

### 4. Choose the countries

**Test and release → Production → Countries/regions → Add countries/regions.** Production has its own list: the closed test's countries do not carry over. The closed test used all countries, including "rest of world".

### 5. Create the release

1. **Test and release → Production → Create new release.**
2. Under **App bundles**, choose **Add from library** and pick version code 5. Do not upload the file again: Play refuses a version code it already has.
3. Paste the release notes from `store/listing/en-GB/release-notes.txt`, including the language tags (500 characters at most).
4. **Next**. Resolve any error; read any warning.
5. Save the release. A first release has no rollout percentage: it goes to everyone in the chosen countries.

### 6. Send it for review

1. Open **Publishing overview** and read the list under "Changes not yet sent for review". It should contain only the production release, its countries, and any listing or form changes from above.
2. Send the changes for review. **The app becomes public as soon as Google approves it**, so send it only when ready. Google says managed publishing cannot be used for a first publication.
3. Google says review can take up to seven days, or longer in exceptional cases. The first release was published within about 15 minutes. The result is listed under **Submission activity**. Avoid sending more changes meanwhile: they can move the app to the back of the queue.

## Checks after the release goes live

- [ ] <https://play.google.com/store/apps/details?id=app.web.morse_code_studio> opens in a private browser window, without signing in.
- [ ] The listing shows the right text, screenshots, Data safety section and privacy policy link.
- [ ] A Google account that is not a tester can install it.
- [ ] The app opens with no address bar and with the right icon.
- [ ] Typing a word and pressing Enter plays Morse. The Audio Decoder asks for the microphone and decodes.
- [ ] Settings shows USB-serial and WinKeyer as not available on Android.

Then add the Play link to the root `README.md`, record the result in the [Android build log](../../android-wrapper/docs/android-build-log.md) and thank the testers. They can leave the test from its [opt-in page](https://play.google.com/apps/testing/app.web.morse_code_studio). Feedback sent from a test is private, so anyone who wants to write a public review has to leave the test first.

## Later releases

- **Web release:** deploy to Firebase. Nothing to do in Play Console.
- **Wrapper release:** follow [bump-up-play-store-version.md](../bump-up-play-store-version.md). Try it in the closed test first, then add the same bundle to Production from the library. Updates can be rolled out to a percentage of users.
- **Target Android version:** Google raises the minimum target SDK regularly and warns in Play Console. Version code 5 targets SDK 36. Meeting a new requirement means a wrapper release, usually with a newer Bubblewrap; record the new version in the build log.

## If something goes wrong

| Problem | What to do |
|---|---|
| A fault in the app itself | Fix it, or go back to the last good version, and deploy to Firebase. It reaches Play users without a store release. |
| A fault in the Android wrapper | Build a new bundle with a **higher** version code. Play never goes back to a lower one. During a staged rollout, halt the rollout first. |
| An address bar appears in the app | `https://morse-code-studio.web.app/.well-known/assetlinks.json` is missing or has lost a fingerprint. It must list both the Play app signing key and the upload key (build log, Steps 7 and 12). |
| Google rejects the release | Read the reason in Play Console and the email, fix that point, then send for review again from Publishing overview. |
| The app must be withdrawn | Unpublish it in Play Console. New users can no longer install it; existing users keep it. |
