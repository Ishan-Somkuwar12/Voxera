# Voxera — Giving Gestures a Voice

[![Website CI](https://github.com/Ishan-Somkuwar12/Voxera/actions/workflows/ci.yml/badge.svg)](https://github.com/Ishan-Somkuwar12/Voxera/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20App-voxera--494d7.web.app-1A54D1)](https://voxera-494d7.web.app/)
[![Version](https://img.shields.io/badge/Release-P0--P4%20Prepared-0F766E)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Voxera (SignSpeak)** is an assistive sign-to-voice communication application pairing an **ESP32 WROOM-32** smart glove concept (five flex sensors over Web Bluetooth BLE) with a browser-based communication dashboard, phrase deck, sentence composer, and native Web Speech voice output.

**Live Website:** [https://voxera-494d7.web.app](https://voxera-494d7.web.app)

> **Post-Exhibition Hardware & Release Notice:** The assembled physical Voxera glove was submitted to our college after the exhibition, and the original Arduino `.ino` sketch is not archived in this repository (see [`Firmware/README.md`](./Firmware/README.md)). All web application code, BLE protocol parsing, snap calibration, native Web Speech synthesis, persistent personalization, and simulated demo workflows are implemented and verified in software without physical glove hardware.

---

## Problem Statement

People who rely on non-verbal or gesture-based communication often face daily communication friction when interacting with listeners unfamiliar with sign language, especially during urgent requests (medical help, assistance, everyday needs). Many wearable translators are costly, proprietary, or tied to dedicated mobile ecosystems.

## Proposed Solution

Voxera lowers hardware barriers by pairing a single-glove wearable (**ESP32 WROOM-32** + five resistive **flex sensors**) over browser **Web Bluetooth BLE** with a zero-install progressive web dashboard (**SignSpeak**). The interface prioritizes fast everyday speech through an interactive **Phrase Deck**, **Pinned Favourites**, **Categorized Custom Phrases**, **Sentence Composer**, gesture-reference studio, and browser-native **Web Speech API** playback — working reliably even without wearing physical hardware.

---

## Key Features

- **Speak Workspace (`TranslationDisplay`):** Prominent high-contrast phrase stage with restrained `aria-live="polite"` announcements, animated acoustic waveform synchronized strictly to speech playback, and accessible **Speak / Replay / Stop / Cancel / Copy / Full-Screen** controls (`44×44px` minimum touch targets).
- **Interactive Phrase Deck (`QuickPhrases`):** Immediate urgent assistance tile (`I Need Help`), built-in core responses and everyday needs tiles, a dedicated **Pinned Favourites** bar across built-in and custom phrases, category filter pills (`All`, `Daily`, `Core`, `Needs`, `Urgent`, `People`), inline add/edit forms, non-blocking delete with **Undo**, and a quick typed phrase speak/save bar.
- **Sentence Composer (`PhraseBuilder`):** Assembles spoken phrases and gestures into multi-word sentences, includes quiet quick-insert chips for saved custom phrases, supports one-click **Save** back to Custom Phrases, and binds `Shift+Space` / `Shift+Backspace` outside text inputs.
- **Persistent Personalization & History (`voxera-personal-phrases`, `voxera-history`):** Versioned browser `localStorage` persistence with strict sanitization and partial corruption recovery — without mutating built-in gesture or quick-phrase constants.
- **Gesture Reference Studio (`GestureLibrary` + `HandPostureSvg`):** Visual reference library of 20 single-glove poses categorized accurately into *Core Candidate*, *Experimental*, and *Planned*, with quick test dispatch into Speak.
- **Voice & Preferences Drawer (`VoiceSettingsDrawer`):** Accessible slide-over dialog featuring an **Active Voice** summary card, language pronunciation selector, system voice selector, **Speech Speed** (`0.5×–2.0×`), **Speech Pitch** (`0.5×–2.0×`), **Speech Volume** (`0%–100%`), default reset, live **Test Voice / Stop** preview, and workspace toggles.
- **Browser Web Speech Engine (`useSpeech.ts`):** Native `window.speechSynthesis` + `SpeechSynthesisUtterance` pipeline with English sentence-casing normalization, punctuation-preserving chunking for long sentences, monotonic session/attempt cancellation preventing overlap across rapid clicks, async `voiceschanged` handling, autoplay unlock, and watchdog default-voice recovery.
- **Diagnostics Workspace (`DiagnosticsPanel` & `DeviceStatusCard`):** Real-time 5-finger telemetry bars, raw ADC alongside separate snapped ADC readouts, simulated `DemoPanel` presets (`1`–`5` and `G:1`–`G:5`), BLE protocol metadata, live BLE packet logs, and Speech Engine runtime logs.
- **Direct ESP32 BLE Architecture (`services/ble.ts`):** User-initiated pairing with `"Voxera-Glove"` (`a7d40001-...` / `a7d40002-...`), UTF-8 framing, `TEST:HELLO` connection testing, 15-hex-character ADC decoding, snap-to-value 3-packet stability matching, and neutral (`G:0`) interlock.
- **Accessible Light & Dark Themes:** Cool-slate tinted surfaces with cobalt-blue communication accents, semantic Urgent/Success/Warning/Info tokens, `DM Sans` / `Manrope` / `JetBrains Mono` typography, keyboard navigation (`Skip to main content`, Escape focus return), responsive `375px` / `768px` / `1280px` layouts, and `prefers-reduced-motion` support.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend & UI | React 19, TypeScript 7, Vite 8, Tailwind CSS v3, Radix UI (`Dialog`, `Slider`, `Switch`, `Tooltip`, `Slot`), Lucide React |
| Hardware Link | Browser Web Bluetooth API (`navigator.bluetooth`), UTF-8 `TextDecoder` |
| Speech Output | Native Browser Web Speech API (`window.speechSynthesis`) + Web Audio chime |
| Storage | Versioned browser `localStorage` (`voxera-settings`, `voxera-personal-phrases`, `voxera-history`, `signspeak-theme`) |
| Hosting | Firebase Hosting (Spark free plan, `voxera-494d7`) |
| Tooling & CI | pnpm 12, oxlint, Node `node:test`, GitHub Actions |

---

## Website Screenshots

### 1. Speak Workspace — Desktop

![Voxera Speak Workspace Desktop](./Docs/screenshots/speak-desktop.png)

### 2. Speak Workspace — Mobile (`375px`)

![Voxera Speak Workspace Mobile](./Docs/screenshots/speak-mobile.png)

### 3. Gesture Reference Studio

![Voxera Gesture Reference Studio](./Docs/screenshots/gesture-studio.png)

### 4. Diagnostics Workspace

![Voxera Diagnostics Workspace](./Docs/screenshots/diagnostics-workspace.png)

### 5. Voice & Preferences Drawer

![Voxera Voice and Preferences Drawer](./Docs/screenshots/voice-preferences-drawer.png)

### 6. Custom Phrases & Pinned Favourites

![Voxera Custom Phrases and Favourites](./Docs/screenshots/custom-phrases-favourites.png)

> Hardware photographs are not currently archived in the repository because the assembled V1 glove prototype was handed over to our college after the exhibition.

---

## System Architecture

```mermaid
flowchart LR
    S["5 Flex Sensors<br/>GPIO 32, 33, 34, 35, 36"] --> ESP["ESP32 WROOM-32<br/>12-bit ADC + BLE GATT Server<br/>(Voxera-Glove)"]
    ESP -- "BLE Notify / Read (UTF-8)<br/>F:15hex, G:0..5, G:X, TEST:HELLO" --> BLE["Web Bluetooth Client<br/>website/src/services/ble.ts"]
    BLE --> SNAP["Snap Config & Matcher<br/>SNAP_GESTURE_CONFIG"]
    SNAP --> TRACK["3x Stability + Neutral Gate<br/>useGestureData.ts"]
    TRACK --> UI["SignSpeak Dashboard<br/>Speak · Gestures · Diagnostics"]
    DECK["Phrase Deck · Favourites ·<br/>Custom Phrases · Sentence Composer"] --> UI
    UI --> TTS["Native Web Speech Engine<br/>Chunking · Session Lock · Pitch/Speed/Vol<br/>src/hooks/useSpeech.ts"]
    ESP -. "Onboard Hardware Audio Path" .-> DF["DFPlayer Mini + Amp + Speaker"]
```

For full architectural, calibration, and BLE specification notes, see [`Docs/ARCHITECTURE.md`](./Docs/ARCHITECTURE.md), [`Docs/BLE_PROTOCOL.md`](./Docs/BLE_PROTOCOL.md), and [`Docs/CALIBRATION.md`](./Docs/CALIBRATION.md).

---

## Hardware & Protocol Overview

| Component | Role | Status |
|---|---|---|
| ESP32 WROOM-32 DevKit V1 | Microcontroller, ADC1 sampling & BLE GATT server (`Voxera-Glove`) | Verified MCU architecture |
| 5 × Flex Sensors | Thumb (`GPIO 32`), Index (`GPIO 33`), Middle (`GPIO 34`), Ring (`GPIO 35`), Little (`GPIO 36`) | Active sensing modality (no MPU6050 IMU) |
| Divider Resistors & Harness | Voltage-divider analog conditioning | Verified circuit pattern |
| DFPlayer Mini + Booster + Speaker | Standalone onboard glove audio hardware | Included in prototype BOM |
| Charging Module + Battery | Portable glove power supply | Included in prototype BOM |

**Confirmed Gesture Mappings (`G:0`–`G:5`, `G:X`) & Calibration (`SNAP_GESTURE_CONFIG`):**
- `G:0` → `ALL FINGERS STRAIGHT` (`[620, 620, 870, 270, 660]`, neutral gate; never auto-spoken)
- `G:1` → `CALL THE POLICE` (Thumb bent)
- `G:2` → `NEED HELP` (Index bent)
- `G:3` → `I AM MUTE` (Middle bent)
- `G:4` → `NEED WATER` (Ring bent)
- `G:5` → `THANK YOU` (Little bent)
- `G:X` → `Unknown gesture` (silent; preserves neutral lock)

---

## Repository Structure

```text
Voxera/
├── .github/
│   ├── workflows/ci.yml              # Lint, tsc -b, unit tests & production build CI
│   ├── ISSUE_TEMPLATE/               # Bug report & feature request forms
│   └── pull_request_template.md
├── Docs/
│   ├── assets/                       # Historical exhibition screenshots
│   ├── screenshots/                  # Verified P0-P4 desktop & mobile screenshots
│   ├── ARCHITECTURE.md
│   ├── BLE_PROTOCOL.md
│   ├── CALIBRATION.md
│   ├── HARDWARE.md
│   ├── ROADMAP.md
│   ├── SETUP.md
│   └── TROUBLESHOOTING.md
├── Firmware/
│   └── README.md                     # Hardware allocation & BLE contract for missing .ino
├── website/
│   ├── public/
│   │   ├── THIRD_PARTY_NOTICES.txt   # Bundled runtime dependency & font notices
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/            # Speak, Gestures, Diagnostics, Composer & Voice Settings UI
│   │   │   ├── layout/               # Accessible Header & TeamFooter
│   │   │   └── ui/                   # Radix/Tailwind UI primitives & HandPostureSvg
│   │   ├── hooks/                    # useSpeech, useGestureData, usePersonalPhrases, useSettings, useTheme
│   │   ├── lib/                      # constants, personalPhrases, historyStorage, utils
│   │   ├── pages/                    # Dashboard.tsx
│   │   ├── services/                 # ble.ts (GATT client, hex decode & snap stability), firebase.ts (stub)
│   │   └── types/                    # TypeScript interfaces & Web Bluetooth types
│   ├── tests/                        # ble.test.mjs, personalPhrases.test.mjs, speech.test.mjs
│   ├── firebase.json                 # Firebase Hosting config (Spark free tier)
│   ├── package.json
│   └── pnpm-lock.yaml
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── PROJECT_STATUS.md
├── README.md
├── SECURITY.md
└── THIRD_PARTY_NOTICES.md
```

---

## Installation, Setup & Verification

### Prerequisites

- **Node.js:** `^20.19.0` or `>=22.12.0`
- **pnpm:** `12.x` (`npm i -g pnpm`)
- **Supported BLE Browser:** Desktop Chrome or Microsoft Edge over `https://` or `http://localhost` (Demo, Custom Phrases, Sentence Composer, and Speech work in all modern browsers with `window.speechSynthesis` voices)

### Local Development

**Windows (PowerShell):**

```powershell
# Only if PowerShell execution policy restricts script wrappers:
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

cd C:\Voxera\website
pnpm install --frozen-lockfile
pnpm dev          # http://localhost:5173
```

**Linux / macOS:**

```bash
cd website
pnpm install --frozen-lockfile
pnpm dev          # http://localhost:5173
```

### Verification Commands (Run from `website/`)

```bash
pnpm lint         # Oxlint checks across src/ (0 warnings/errors)
pnpm typecheck    # Strict TypeScript compilation check (tsc -b)
pnpm test         # Automated Node tests (BLE parsing, storage recovery, speech lifecycle)
pnpm build        # Production bundle output -> website/dist/
pnpm preview      # Preview production bundle locally
```

See [`Docs/SETUP.md`](./Docs/SETUP.md) for OS voice notes, Linux Web Bluetooth details, and Firebase deployment instructions, and [`Docs/TROUBLESHOOTING.md`](./Docs/TROUBLESHOOTING.md) for diagnostic steps.

---

## Browser Compatibility & Voice Output Notes

| Capability | Desktop Chrome / Edge | Android Chrome | Firefox / Safari / iOS |
|---|---|---|---|
| Web Bluetooth (`Connect Glove`) | Supported (`https://` / `localhost`) | Supported (`https://`) | Not supported (shows non-blocking warning) |
| Web Speech API Voice Output | Depends on OS/browser installed voices | Depends on Android OS voices | Direct-tap supported where voices exist |
| Phrase Deck, Favourites & Composer | Supported | Supported | Supported |

> **OS & Cross-Browser Speech Disclosure:** Audible speech depends directly on the client's native **Web Speech API** (`window.speechSynthesis`) and installed operating system voices. Voice availability, voice count, pronunciation timbre, and offline synthesis vary across browsers and operating systems. Cross-browser mobile Safari, Firefox, and Linux hardware tests were not executed hands-on in this release; UI text displays remain active regardless of voice engine state.

---

## Hardware & Firmware Limitations

- **No Physical Glove Access / Missing `.ino`:** Physical ESP32 hardware was submitted to our college after the exhibition and the flashed Arduino `.ino` file is unavailable in this workspace.
- **Software-Verified Protocol vs Hardware Integration:** BLE UUIDs, UTF-8 framing, hexadecimal `F:` decoding, `SNAP_GESTURE_CONFIG` thresholds, and 3-packet stability rules implemented in `website/src/services/ble.ts` are verified via automated unit tests (`ble.test.mjs`) and production TypeScript/Vite builds, **not** re-tested against physical flex sensor hardware after submission.
- **Static Single-Glove Constraints:** Flex-only sensing (`G:0`–`G:5`) requires re-calibration when rebuilt with different resistors, batteries, or users. USB Web Serial is not implemented.

---

## Contributing

Contributions improving UI accessibility, calibration tooling, automated tests, open-source ESP32 firmware reconstruction, or future dataset workflows are welcome. Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) before opening a pull request.

---

## Contributors & Acknowledgements

Voxera was developed collaboratively by the **Voxera Team** as a first-year engineering project.

- **Project Development:** Wearable prototype assembly, sensor calibration, firmware experimentation, and interface design were carried out collaboratively by the **Voxera Team**.
- **Repository Maintainer:** [Ishan Somkuwar](https://github.com/Ishan-Somkuwar12) (`@Ishan-Somkuwar12`)

---

## License

Licensed under the **[MIT License](./LICENSE)** (`Copyright (c) 2026 Ishan Somkuwar and Voxera Contributors`). See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for distributed dependency attributions, or view the live deployed notices at [https://voxera-494d7.web.app/THIRD_PARTY_NOTICES.txt](https://voxera-494d7.web.app/THIRD_PARTY_NOTICES.txt).
