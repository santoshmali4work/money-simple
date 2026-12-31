# Money Simple — Android app

This folder contains the dedicated Capacitor Android app project. It reuses the existing static HTML, CSS and JavaScript website; the live website and its files are not changed by the app build.

## Requirements

- Node.js 20 or newer
- Android Studio with the Android SDK installed
- Java 21 (use the JDK bundled with Android Studio if configured)

## Automated test build

The `android-v1` branch includes a GitHub Actions workflow that builds a debug APK and stores it as the `money-simple-debug-apk` artifact when Android app files change. This APK is for device testing only; it is not a Play Store release build.

## Status bar

The Capacitor Status Bar plugin is configured for the current light Money Simple theme: a light status-bar background with dark time, network and battery icons. If a dark app theme is introduced later, its status-bar icon style should be switched to light icons to preserve contrast.

## First-time setup

From this folder:

```bash
npm install
npm run copy:web
npx cap add android
npx cap sync android
npx cap open android
```

Android Studio opens the native project. Let Gradle finish syncing, then run the app on an Android emulator or a USB-connected Android phone.

## Updating website content in the app

When website files change on the repository root:

```bash
npm run android:sync
```

Then rebuild and test the Android app in Android Studio.

## App identity

- Display name: Money Simple
- Android application ID: `in.moneysimple.app`
- First release: Android
- V1: no account, login, registration or cloud data collection

The app bundles the website files locally. It does not need to load the live website in a remote browser view. The website's calculator inputs continue to be processed in the app's local web content.

## Release checklist

Before publishing, verify every calculator, guide navigation, external links, back-button behaviour, keyboard/input behaviour, offline launch, app icon, splash screen, accessibility, privacy disclosures and Play Console requirements. Generate and securely store a signed Android App Bundle (AAB); never commit signing keys or passwords.
