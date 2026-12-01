# Voxera — SignSpeak Smart Glove Project

> Real-time sign language to voice conversion using an ESP32 smart glove and the SignSpeak web dashboard.

**Live Web App (Firebase Hosting):** https://voxera-494d7.web.app

## Overview

Voxera is an assistive hardware + software system that translates sign language gestures into spoken words. The smart glove (ESP32 WROOM-32, flex sensors, MPU6050, DFPlayer Mini + speaker) captures hand motion data for standalone audio output and pairs with the **SignSpeak** web dashboard for visual display, phrase composition, history logging, and browser text-to-speech.

## Repository Structure

```text
Voxera/
├── website/          # SignSpeak — React + Vite dashboard & Firebase Hosting config
├── Firmware/         # ESP32 WROOM-32 firmware for the smart glove (Phase 3)
├── Docs/             # Project documentation, circuit diagrams, BOM
└── PROJECT_STATUS.md # Architecture, status, known issues, and runbooks
```

## Phases

| Phase | Scope | Status |
|-------|-------|--------|
| **Phase 1** | SignSpeak web dashboard (demo mode, TTS, phrase builder, gesture library) & GitHub sync | ✅ Complete |
| **Phase 2** | Firebase Hosting configuration & live deployment (`voxera-494d7` Spark plan) | ✅ Complete |
| **Phase 3** | ESP32 hardware connectivity (Web Bluetooth / Firebase RTDB) & glove firmware | 🔜 Planned |

---

## Local Development

**Prerequisites:** Node.js ≥ 18, pnpm ≥ 8 (`npm i -g pnpm`)

```powershell
cd C:\Voxera\website
pnpm install
pnpm dev        # → http://localhost:5173
```

### Features

- **Live translation dashboard** — high-contrast `aria-live="polite"` output with confidence & latency readout
- **Demo mode** — simulate `Hello`, `Thank You`, `Yes`, `No`, and `I Need Help` (click or keys `1`–`5`)
- **Phrase builder** — combine multiple gestures into sentences (`Shift+Space` to speak, `Shift+Backspace` to undo)
- **Auto + manual text-to-speech** via browser Web Speech API (zero cost; optional ElevenLabs engine UI)
- **Device connectivity & telemetry preview** — offline hardware notice plus simulated flex & IMU bars
- **Translation history** — up to 50 persisted entries with timestamps and audio replay
- **Voice settings** — engine, language (10 options), system voice, speed, volume, and toggles
- **Gesture library** — 20 gestures across 9 categories with search, filters, and test triggers
- **Light / dark mode** — persisted across sessions
- **Simulated vs live data** — clearly distinguished with `Simulated Data` vs `ESP32 Live` badges

---

## Deploying to Firebase Hosting (Phase 2)

Hosting is configured in [`website/firebase.json`](./website/firebase.json) (`public: "dist"`, SPA rewrite to `/index.html`) and [`website/.firebaserc`](./website/.firebaserc) (`voxera-494d7`, free Spark plan).

**Prerequisites:** Firebase CLI (`npm install -g firebase-tools`)

```powershell
# 1. Authenticate (first time only; use firebase.cmd in Windows PowerShell)
firebase.cmd login

# 2. Build the production bundle and deploy Hosting
cd C:\Voxera\website
pnpm build
firebase.cmd deploy --only hosting
```

Live URL: https://voxera-494d7.web.app

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 19 + Vite 8 | UI framework + build tooling |
| TypeScript | Type safety |
| Tailwind CSS v3 + Radix UI | Accessible, responsive styling + light/dark themes |
| Lucide React | Icons |
| Web Speech API | Browser-native TTS |
| Firebase Hosting | Static SPA hosting on Spark free tier |
| Firebase RTDB (stub) | Commented stub in `website/src/services/firebase.ts` |

---

## Contributing

This is an academic/personal project. Issues and suggestions are welcome.

## License

MIT
