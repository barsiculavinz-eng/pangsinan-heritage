# Pangasinan Heritage Android app

`Pangasinan-Heritage.apk` in the project root is an installable Android package containing the built website. It supports Android 7.0 (API 24) and newer. Keep Android System WebView updated for current browser features.

Transfer the APK to your Android phone, open it from Files/Downloads, and follow the installation prompt. If Android requests it, allow that file-opening application to install this APK. This is a directly distributed, development-signed APK.

Pages, photos, search, gallery and the cost estimate are included offline. The optional map tiles and external websites require internet. Telephone, email and external website links open their corresponding Android applications. Android Back closes the gallery/menu first, then navigates back through page history.

## Rebuild

From the project root, run `npm run build` after website changes, then:

```powershell
powershell -ExecutionPolicy Bypass -File android/build.ps1
```

The build uses Java 17+, Android platform 35 and build-tools 35.0.1 from `ANDROID_HOME`. It compiles the native shell, bundles `dist`, aligns the APK, signs it and verifies the signature. No Gradle download is required.

Keep `android/.local/development.keystore` private and retain it if you want future builds to install as updates. Build files and the local signing key are excluded from Git. A Play Store production release should use a dedicated release-signing process.
