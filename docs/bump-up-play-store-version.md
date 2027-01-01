# Bump up the Play Store version

Only needed when the Android shell changes (icon, name, colours, minimum or target Android version, Bubblewrap version). Web-only changes need just `npm run build` and the Firebase deploy; Android users get them straight away.

## 1. Build the new `.aab`

Run in your own terminal (Bubblewrap asks questions):

```bash
cd android-wrapper
# edit twa-manifest.json first if the shell changed
npx @bubblewrap/cli@1.27.0 update   # raises appVersionCode by 1
npx @bubblewrap/cli@1.27.0 build
```

- Enter the keystore password (`~/keys/mcs-upload.keystore`) at **both** password prompts.
- If asked to apply changes from the web manifest, answer **No**.
- Check `appVersionCode` / `appVersionName` in `twa-manifest.json` afterwards.
- Output: `app-release-bundle.aab` (upload to Play) and `app-release-signed.apk` (phone testing).

## 2. Upload to Play Console

1. To try it with testers first: **Test and release → Testing → Closed testing → Alpha → Create new release**. To release it to everyone: **Test and release → Production → Create new release**. A bundle already uploaded to Alpha is added to Production with **Add from library**, not uploaded again.
2. Upload `android-wrapper/app-release-bundle.aab`. Its version code must be higher than the previous one.
3. Add release notes:
   ```
   <en-GB>
   What changed in this version.
   </en-GB>
   ```
4. **Next → Preview and confirm → Save and publish** (or send the changes for review from Publishing overview).

## Notes

- Nothing to change in `assetlinks.json`; both Play and upload key fingerprints are already listed.
- Installing the signed APK over a Play install fails: run `adb uninstall app.web.morse_code_studio` first.
- Production steps and checks: [store-deployment/android-play-store.md](store-deployment/android-play-store.md).
- Full history and details: [android-wrapper/docs/android-build-log.md](../android-wrapper/docs/android-build-log.md).
