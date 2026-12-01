# Voxera SignSpeak (Frontend)

> Assistive sign-to-voice web dashboard for the Voxera ESP32 smart glove prototype.

See the root [`README.md`](../README.md) and [`PROJECT_STATUS.md`](../PROJECT_STATUS.md) for overall project phases and architecture.

## Tech Stack

- **React 19 + Vite 8 + TypeScript**
- **Tailwind CSS v3 + Radix UI** (`Inter` interface font, `Manrope` headings, light & dark modes)
- **Lucide React** icons
- **Web Speech API** (zero-cost browser TTS with error fallback and recognition chime)
- **Firebase Hosting** (`firebase.json` + `.firebaserc`, free Spark plan)

## Commands

```powershell
cd C:\Voxera\website
pnpm install
pnpm dev      # Start local dev server (http://localhost:5173)
pnpm lint     # Run oxlint checks
pnpm build    # TypeScript check + Vite production bundle (dist/)
pnpm preview  # Preview dist/ locally
```

## Deploy to Firebase Hosting

```powershell
cd C:\Voxera\website
pnpm build
firebase.cmd deploy --only hosting
```

## Folder Overview

```text
src/
├── components/
│   ├── dashboard/    # TranslationDisplay, PhraseBuilder, QuickPhrases, DemoPanel, DeviceStatus, DiagnosticsPanel, GestureLibrary, TranslationHistory, VoiceSettings
│   ├── layout/       # Header (branding, Communication/Diagnostics switcher, device status, theme)
│   └── ui/           # Accessible UI primitives (Badge, Button, Card, Input, Select, Slider, Switch, Tabs, Tooltip)
├── hooks/            # useGestureData, useSpeech, useSettings, useTheme
├── lib/              # constants.ts (single-glove reviewed gestures, quick phrases, presets), utils.ts
├── pages/            # Dashboard.tsx
├── services/         # firebase.ts (inactive commented stub; Phase 3 targets direct Web Bluetooth BLE)
└── types/            # Shared TypeScript interfaces
```

## Notes

- **Phase 2.5 Scope:** Uses simulated gesture data and manual quick phrases only. Physical ESP32 WROOM-32 hardware, Web Bluetooth (BLE) pairing, and sensor calibration are scheduled for **Phase 3**.
- **Gesture Claims:** The 20 entries in the Gesture Library represent a single-glove prototype reference (5 primary Phase 3 candidates, 10 experimental, 5 planned) and are not yet physically validated or a full ISL/ASL translator.
- **Speech Language:** Selects browser voice pronunciation accent only; it does not translate text between languages.
