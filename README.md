# व्रत — काशी पंचांग (React + Vite + Tailwind + Capacitor Android APK)

A full-fledged, offline-capable Hindi Android application built with **React 18, Vite, Tailwind CSS, Lucide Icons, and Capacitor 6**.

## Features
- **Perpetual Kashi Drik-Siddhanta Engine (1950–2100+):** Works for 2026, 2028, 2035, 2050, or any year up to 2100 without yearly updates.
- **Calendar First:** Opens directly on the monthly calendar with today highlighted, Kashi Purnimanta Maas/Paksha/Samvat, swipe gestures, and quick year-month jump.
- **Vrat & Parana Tab:** Exact Vrat start & Parana times (zero-duplicate lunar-cycle logic), Hindi search, year selector, and synchronized horizontal slider + scroll arrows for category filters.
- **Live Tithi Tab:** Current ongoing Tithi with moon phase, progress bar, exact end time, next Tithi, and 15/30-day upcoming Tithi schedule.
- **In-App QA Diagnostic Suite (`जाँच`):** Runs 7 automated astronomical & performance tests right on your phone.

---

## Option 1: Get the `.apk` in 3 Minutes Without Installing Android Studio (GitHub Actions)
1. Create a new free repository on **GitHub** (e.g., `vrat-android-app`).
2. Upload all extracted files from this ZIP into the repository (make sure `.github/workflows/build-apk.yml` is included).
3. Open the **Actions** tab in your GitHub repo → click **Build Vrat Android APK** → click **Run workflow** (or it starts automatically on push).
4. Wait ~3 minutes for the green tick, then scroll down to **Artifacts** and download **`Vrat-Kashi-Panchang-APK`**.
5. Transfer `Vrat-Kashi-Panchang.apk` to your Android phone and tap to install!

---

## Option 2: Build the `.apk` Locally on Your PC (Node.js 20 + Android Studio)
```bash
npm install
npm run cap:init-android
npx @capacitor/assets generate --android
npx cap sync android
```
Then either:
- **Command line:**
  ```bash
  cd android
  ./gradlew assembleDebug
  # Output APK: android/app/build/outputs/apk/debug/app-debug.apk
  ```
- **Or Android Studio:**
  ```bash
  npm run cap:open
  ```
  In Android Studio, go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
