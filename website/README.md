# Voxera SignSpeak (Web Dashboard)

Assistive sign-to-voice web application for the **Voxera** ESP32 WROOM-32 smart glove prototype, hosted at **[https://voxera-494d7.web.app](https://voxera-494d7.web.app)**.

For full system architecture, hardware pins, BLE specification, calibration math, and roadmap, inspect the root [`README.md`](../README.md) and [`Docs/`](../Docs/) directory.

---

## Tech Stack

- **React 19 + Vite 8 + TypeScript 7** (`noUnusedLocals` & `noUnusedParameters` enforced)
- **Tailwind CSS v3 + Radix UI** (`DM Sans`, `Manrope` headings, `JetBrains Mono` telemetry/UUIDs, light & dark modes)
- **Web Bluetooth API** (`src/services/ble.ts` targeting `"Voxera-Glove"` GATT Read/Notify UTF-8 streams + snap-to-value stability tracking)
- **Native Web Speech Engine** (`window.speechSynthesis` sentence-case normalization, punctuation-preserving chunking, monotonic session locking, local OS voice selection, pitch/rate/volume tuning & watchdog retry in `src/hooks/useSpeech.ts`)
- **Persistent Personalization** (`src/lib/personalPhrases.ts`, `src/lib/historyStorage.ts`, `src/hooks/usePersonalPhrases.ts`) supporting categorized custom phrases, favourites, delete/undo recovery, and versioned `localStorage` sanitization
- **Lucide React** icons
- **Firebase Hosting** (`firebase.json` + `.firebaserc`, Spark free plan)

---

## Scripts

Run inside `website/` (on Windows PowerShell, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first if needed):

```powershell
cd C:\Voxera\website
pnpm install --frozen-lockfile
pnpm dev        # Start local dev server (http://localhost:5173)
pnpm lint       # Run oxlint checks
pnpm typecheck  # Run tsc -b strict type checks
pnpm test       # Run Node automated BLE parser, snap logic & speech tests
pnpm build      # TypeScript check + Vite production bundle -> dist/
pnpm preview    # Preview dist/ locally
```

---

## Deploy to Firebase Hosting

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
cd C:\Voxera\website
pnpm lint; pnpm typecheck; pnpm test; pnpm build
firebase.cmd deploy --only hosting --project voxera-494d7
```

---

## Folder Structure

```text
website/
├── public/
│   ├── THIRD_PARTY_NOTICES.txt
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── dashboard/ # TranslationDisplay, PhraseBuilder, QuickPhrases, DemoPanel, DeviceStatus, DiagnosticsPanel, GestureLibrary, TranslationHistory, VoiceSettings, VoiceSettingsDrawer
│   │   ├── layout/    # Header, TeamFooter
│   │   └── ui/        # Accessible Radix + Tailwind primitives & HandPostureSvg
│   ├── hooks/         # useGestureData, useSpeech, usePersonalPhrases, useSettings, useTheme
│   ├── lib/           # constants.ts, personalPhrases.ts, historyStorage.ts, utils.ts
│   ├── pages/         # Dashboard.tsx
│   ├── services/      # ble.ts (BLE protocol + SNAP_GESTURE_CONFIG + stability tracker), firebase.ts (inactive stub)
│   └── types/         # TypeScript definitions & Web Bluetooth declarations
└── tests/             # Automated unit/protocol tests (ble.test.mjs, personalPhrases.test.mjs, speech.test.mjs)
```
