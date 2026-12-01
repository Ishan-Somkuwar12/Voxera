# Voxera — SignSpeak Smart Glove Project

> Assistive sign-to-voice communication interface and ESP32 smart glove system.

**Live Web App (Firebase Hosting):** https://voxera-494d7.web.app  
*(Note: Phase 2.5 UI/UX refinements are ready in local preview before the next Hosting deploy.)*

## Overview

Voxera pairs a single-glove hardware prototype (**ESP32 WROOM-32**, **5 flex sensors**, **MPU6050**, **DFPlayer Mini + speaker**, and charging module) with the **SignSpeak** web interface. The dashboard provides a calm, accessible **Communication Mode** (usable immediately without hardware via manual quick phrases and custom text) alongside a **Diagnostics Mode** for simulated sensor telemetry and upcoming Phase 3 Web Bluetooth (BLE) integration.

## Repository Structure

```text
Voxera/
├── website/          # SignSpeak — React + Vite dashboard & Firebase Hosting config
├── Firmware/         # ESP32 WROOM-32 firmware for the smart glove (Phase 3)
├── Docs/             # Project documentation, circuit diagrams, calibration notes
└── PROJECT_STATUS.md # Architecture, status, known issues, and deployment runbook
```

## Phases

| Phase | Scope | Status |
|-------|-------|--------|
| **Phase 1** | SignSpeak web dashboard & GitHub repository setup | ✅ Complete |
| **Phase 2** | Firebase Hosting configuration & live deployment (`voxera-494d7` Spark plan) | ✅ Complete |
| **Phase 2.5** | Visual identity, Communication/Diagnostics modes, Web Speech fixes, accessibility & single-glove library review | ✅ Complete (Local Preview) |
| **Phase 3** | Direct ESP32 Web Bluetooth (BLE) pairing, calibration & glove firmware | 🔜 Planned |

---

## Local Development

**Prerequisites:** Node.js ≥ 18, pnpm ≥ 8 (`npm i -g pnpm`)

```powershell
cd C:\Voxera\website
pnpm install
pnpm dev        # → http://localhost:5173
```

### Key Features

- **Communication Mode:** High-contrast `aria-live="polite"` output, **Speak / Replay / Stop / Copy / Full-Screen** controls (`44px+` touch targets), **Phrase Builder** (`Undo`, `Clear`, `Copy`, `Speak Phrase`), and **Manual Quick Phrases** + custom text input usable without the glove.
- **Diagnostics Mode:** **Simulated Gesture Controls** (`1`–`5`), **Flex & MPU6050 Telemetry** preview (`Simulated Preview` + `Reset`), system/speech diagnostics, and Phase 3 Web Bluetooth & calibration placeholders.
- **Truthful Data Distinction:** Explicitly separates **Manual Input**, **Simulated Data** (clearly marked as mock values), and future **ESP32 Live** readings.
- **Voice Output:** Browser-native Web Speech API with local-voice preference, retry fallback, clear error messages (preserving text on failure), recognition chime, speed/volume controls, and **Speech Language** selection (pronunciation accent only; does not translate text).
- **Single-Glove Gesture Library:** 20 gestures reviewed for single-glove (`5 flex + MPU6050`) feasibility and categorized into *Phase 3 Candidates*, *Experimental*, and *Planned*. Does not claim full ISL/ASL coverage or physical hardware validation yet.
- **Light & Dark Modes + Reduced Motion:** Neutral consumer surfaces with indigo accents, clean typography (`Inter` & `Manrope`), and `prefers-reduced-motion` support.

---

## Deploying to Firebase Hosting

Hosting is configured in [`website/firebase.json`](./website/firebase.json) (`public: "dist"`, SPA rewrite to `/index.html`) and [`website/.firebaserc`](./website/.firebaserc) (`voxera-494d7`, free Spark plan).

```powershell
# Authenticate once (use firebase.cmd in Windows PowerShell)
firebase.cmd login

# Build production bundle and deploy Hosting
cd C:\Voxera\website
pnpm build
firebase.cmd deploy --only hosting
```

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 19 + Vite 8 | UI framework + build tooling |
| TypeScript | Type safety |
| Tailwind CSS v3 + Radix UI | Accessible UI primitives + custom light/dark tokens (`Inter` & `Manrope`) |
| Lucide React | Icons |
| Web Speech API | Browser-native TTS (zero paid APIs required) |
| Firebase Hosting | Static SPA hosting on Spark free tier |
| Firebase RTDB (stub) | Inactive commented stub in `website/src/services/firebase.ts` |

---

## License

MIT
