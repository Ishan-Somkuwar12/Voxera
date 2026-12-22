# Voxera — Giving Gestures a Voice

[![Website CI](https://github.com/Ishan-Somkuwar12/Voxera/actions/workflows/ci.yml/badge.svg)](https://github.com/Ishan-Somkuwar12/Voxera/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20App-voxera--494d7.web.app-4F46E5)](https://voxera-494d7.web.app/)
[![Version](https://img.shields.io/badge/Version-1.0.0%20Exhibition%20Prototype-0F766E)](./CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Voxera (SignSpeak)** is a wearable sign-to-voice assistive communication prototype combining a 5-sensor ESP32 smart glove with a browser-based Web Bluetooth dashboard and speech output system.

**Live Website:** [https://voxera-494d7.web.app](https://voxera-494d7.web.app)

> **Post-Exhibition Hardware Notice:** The physical Voxera glove hardware was submitted to our college after the exhibition, and the final Arduino `.ino` sketch is not archived in this repository (see [`Firmware/README.md`](./Firmware/README.md)). All web application code, BLE protocol parsing, snap calibration, native Web Speech synthesis, and simulated demo workflows remain complete, tested at the software level, and usable in any modern browser without physical hardware.

---

## Problem Statement

Individuals who rely on non-verbal or gesture-based communication often face daily barriers when interacting with people unfamiliar with sign language, especially during urgent situations (medical assistance, police help, basic needs). Commercial wearable translators are often costly, proprietary, or tied to dedicated mobile ecosystems.

## Proposed Solution

Voxera lowers hardware complexity to an accessible, single-glove wearable powered by an **ESP32 WROOM-32** and five resistive **flex sensors**, paired directly over **Web Bluetooth BLE** with a zero-install progressive web dashboard (**SignSpeak**). The browser interface decodes incoming hardware telemetry, converts gestures into high-contrast text and audible speech, and includes a glove-free **Demo Mode** and **Quick Phrases** workspace for offline communication, prototyping, and usability demonstrations.

---

## Product Overview & Key Features

- **Communication-First Interface:** High-contrast `aria-live="polite"` output, **Speak / Replay / Stop / Copy / Full-Screen** touch actions (`44px+`), **Phrase Builder** (`Undo`, `Clear`, `Copy`, `Speak Phrase`), and **Quick Phrases** + custom text entry usable without wearing the glove.
- **Direct ESP32 Web Bluetooth BLE (`Voxera-Glove`):** User-initiated GATT pairing (`a7d40001-...` / `a7d40002-...`), UTF-8 payload decoding, automatic disconnect detection, one-click reconnect recovery, and browser compatibility warnings.
- **Hex Telemetry & Snap-to-Value Stability Engine:** Decodes 15-hex-char 12-bit ADC frames (`F:%03X%03X%03X%03X%03X`), displays both raw ADC values and snapped values separately in Diagnostics, enforces 3-consecutive-packet stability, and requires returning to `ALL FINGERS STRAIGHT` (`G:0`) before triggering subsequent gestures.
- **Browser Web Speech Synthesis:** Uses the native Web Speech API (`window.speechSynthesis` + `SpeechSynthesisUtterance`) with English sentence-casing normalization, scored local OS voice selection, autoplay unlock handling, watchdog retry recovery, and diagnostic error logging without paid external APIs or third-party audio clips.
- **Truthful Source Separation:** Explicitly labels `ESP32 Live`, `Neutral · G:0`, `Unrecognized · G:X`, `BLE Connection Test` (`TEST:HELLO`), `Simulated` (with mock-labeled metrics), and `Manual` inputs.
- **Accessible Light & Dark Themes:** Neutral consumer surfaces with indigo accents, `Inter` & `Manrope` typography, keyboard navigation, and `prefers-reduced-motion` support.

---

## Website Screenshots

### Communication Mode (Simulated Demo Active)

![Voxera Communication Mode](./Docs/assets/communication-mode.png)

### Diagnostics Mode (Telemetry, BLE Protocol & Speech Engine)

![Voxera Diagnostics Mode](./Docs/assets/diagnostics-mode.png)

### Hardware Photographs

Physical hardware photographs and exhibition media are not yet included in this repository because the assembled prototype glove was handed over to the college after our exhibition. Photographs will be added under [`Docs/assets/`](./Docs/assets/) if provided later by the team.

---

## System Architecture

```mermaid
flowchart LR
    S["5 Flex Sensors<br/>GPIO 32, 33, 34, 35, 36"] --> ESP["ESP32 WROOM-32<br/>12-bit ADC + BLE GATT Server<br/>(Voxera-Glove)"]
    ESP -- "BLE Notify / Read (UTF-8)<br/>F:15hex, G:0..5, G:X, TEST:HELLO" --> BLE["Web Bluetooth Client<br/>website/src/services/ble.ts"]
    BLE --> SNAP["Snap Config & Matcher<br/>SNAP_GESTURE_CONFIG"]
    SNAP --> TRACK["3x Stability + Neutral Gate<br/>useGestureData.ts"]
    TRACK --> UI["SignSpeak Dashboard<br/>Communication & Diagnostics"]
    DEMO["Quick Phrases / Demo Mode"] --> UI
    UI --> TTS["Native Web Speech Engine<br/>window.speechSynthesis + Unlock<br/>src/hooks/useSpeech.ts"]
    ESP -. "Onboard Audio Hardware" .-> DF["DFPlayer Mini + Amp + Speaker"]
```

Detailed architectural notes are available in [`Docs/ARCHITECTURE.md`](./Docs/ARCHITECTURE.md).

---

## Hardware Components & Bill of Materials

| Component | Role | Status |
|---|---|---|
| ESP32 WROOM-32 DevKit V1 | Microcontroller, ADC1 sampling & BLE GATT server | Verified MCU platform |
| 5 × Flex Sensors | Thumb (`GPIO 32`), Index (`GPIO 33`), Middle (`GPIO 34`), Ring (`GPIO 35`), Little (`GPIO 36`) | Active sensing modality |
| Divider Resistors & Harness | Voltage-divider analog conditioning | Verified circuit approach |
| DFPlayer Mini + Booster + Speaker | Standalone glove audio output subsystem | Included in prototype BOM |
| Charging Module + Battery | Portable power & charging management | Included in prototype BOM |

> **Scope Note:** MPU6050 (IMU) was removed prior to final integration; Voxera uses **5 flex sensors only**. Detailed pin rationale and constraints are documented in [`Docs/HARDWARE.md`](./Docs/HARDWARE.md).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript 7, Vite 8, Tailwind CSS v3, Radix UI, Lucide React |
| Hardware Link | Browser Web Bluetooth API (`navigator.bluetooth`), UTF-8 `TextDecoder` |
| Speech Output | Native Browser Web Speech API (`window.speechSynthesis`) + Web Audio chime |
| Hosting | Firebase Hosting (Spark free tier, `voxera-494d7`) |
| Tooling & CI | pnpm 12, oxlint, Node `node:test`, GitHub Actions |

---

## Hardware-Software Communication & Recognition Workflow

1. **Manual Pairing:** User clicks **Connect Glove** in Chrome or Edge to select `"Voxera-Glove"` (Service `a7d40001-9f0b-4c89-b3af-6b12b5e20401`, Characteristic `a7d40002-9f0b-4c89-b3af-6b12b5e20401`). Direct USB Web Serial is **not** implemented.
2. **Packet Decoding:**
   - `TEST:HELLO` renders **Hello** with a `BLE Connection Test` badge cleanly separated from recognized gestures.
   - `F:%03X%03X%03X%03X%03X` decodes five 12-bit ADC readings (for example `F:26C26C36610E294` → `[620, 620, 870, 270, 660]`).
3. **Threshold Snap & Stability (`SNAP_GESTURE_CONFIG`):**
   - Each finger raw ADC reading is snapped against `bentBelow: [500, 500, 320, 50, 50]` into `straightVal: [620, 620, 870, 270, 660]` or `bentVal: [450, 280, 340, 14, 30]`.
   - Snapped tuples are checked within `±100` tolerance against the 6-row gesture table; 0 or ≥2 matches yield `Unknown gesture` (`G:X`).
   - Three consecutive identical frames are required (`stabilityCount = 3`), and neutral posture (`ALL FINGERS STRAIGHT`, `G:0`) must precede each spoken gesture (`G:1`–`G:5`) to prevent jitter and repeated speech.

See [`Docs/BLE_PROTOCOL.md`](./Docs/BLE_PROTOCOL.md) and [`Docs/CALIBRATION.md`](./Docs/CALIBRATION.md).

---

## Current Gesture Mappings

| Code | Output Phrase | Posture (Snap Reference) | Auto-Speak Behavior |
|---|---|---|---|
| `G:0` | `ALL FINGERS STRAIGHT` | Neutral palm `[620, 620, 870, 270, 660]` | Silent; resets duplicate lock & arms neutral gate |
| `G:1` | `CALL THE POLICE` | Thumb bent `[450, 620, 870, 270, 660]` | Speaks once per neutral cycle |
| `G:2` | `NEED HELP` | Index bent `[620, 280, 870, 270, 660]` | Speaks once per neutral cycle |
| `G:3` | `I AM MUTE` | Middle bent `[620, 620, 340, 270, 660]` | Speaks once per neutral cycle |
| `G:4` | `NEED WATER` | Ring bent `[620, 620, 870, 14, 660]` | Speaks once per neutral cycle |
| `G:5` | `THANK YOU` | Little bent `[620, 620, 870, 270, 30]` | Speaks once per neutral cycle |
| `G:X` | `Unknown gesture` | 0 or ≥2 table matches | Silent; keeps neutral lock unchanged |

> The **Gesture Library** tab also lists 20 conceptual single-glove reference poses categorized into *Core Candidate*, *Experimental*, and *Planned* for future expansion; only the `G:0`–`G:5` poses above match the exhibition calibration table.

---

## Repository Structure

```text
Voxera/
├── .github/
│   ├── workflows/ci.yml            # Lint, tsc -b, unit tests & production build CI
│   ├── ISSUE_TEMPLATE/             # Bug report & feature request forms
│   └── pull_request_template.md
├── Docs/
│   ├── assets/                     # Real UI screenshots of the deployed app
│   ├── ARCHITECTURE.md
│   ├── BLE_PROTOCOL.md
│   ├── CALIBRATION.md
│   ├── HARDWARE.md
│   ├── ROADMAP.md
│   ├── SETUP.md
│   └── TROUBLESHOOTING.md
├── Firmware/
│   └── README.md                   # Transparent status of missing .ino & confirmed hardware specs
├── website/
│   ├── public/
│   │   ├── THIRD_PARTY_NOTICES.txt
│   │   └── favicon.svg
│   ├── src/                        # React + TypeScript SignSpeak web application
│   ├── tests/                      # Automated BLE parser, snap calibration & speech unit tests
│   ├── firebase.json               # Firebase Hosting config (Spark free plan)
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

## Local Development & Testing

**Windows (PowerShell):**

```powershell
# Windows PowerShell only if script execution policy blocks pnpm wrappers:
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

cd C:\Voxera\website
pnpm install --frozen-lockfile
pnpm dev         # http://localhost:5173
```

**Linux / macOS:**

```bash
cd website
pnpm install --frozen-lockfile
pnpm dev         # http://localhost:5173
```

> **Linux Testing Note:** On Linux, open-source Chromium relies on `speech-dispatcher` with a local synthesizer (such as `espeak-ng`, and `--enable-speech-dispatcher` on certain builds) to expose offline voices via `window.speechSynthesis`, whereas Chrome may also offer online voices. Linux Web Bluetooth depends on BlueZ (`5.41+`, `5.43+` recommended) and browser packaging permissions (sandboxed Snap/Flatpak installs or some Chromium flags may need extra setup). Linux desktop speech and hardware Bluetooth checks have **not** been tested directly in this release.

Run verification checks inside `website/`:

```bash
pnpm lint        # oxlint across src/
pnpm typecheck   # tsc -b
pnpm test        # Automated BLE parser, snap calibration & speech unit tests
pnpm build       # Production bundle -> dist/
```

See [`Docs/SETUP.md`](./Docs/SETUP.md) for full Linux/Windows setup and Firebase Hosting deployment instructions and [`Docs/TROUBLESHOOTING.md`](./Docs/TROUBLESHOOTING.md) for common fixes.

---

## Firmware Setup

The original Arduino IDE sketch is not stored in this repository because the assembled hardware was submitted to the college. To reproduce or write firmware compatible with this dashboard:

1. Target **ESP32 WROOM-32** in Arduino IDE with flex dividers wired to GPIO **`32, 33, 34, 35, 36`**.
2. Expose BLE peripheral `"Voxera-Glove"` matching the UUIDs and `F:` / `G:` / `TEST:HELLO` payloads specified in [`Docs/BLE_PROTOCOL.md`](./Docs/BLE_PROTOCOL.md) and [`Firmware/README.md`](./Firmware/README.md).
3. Include `new BLE2902()` on characteristic `a7d40002-9f0b-4c89-b3af-6b12b5e20401` so GATT notifications remain active after connection.

---

## Usage Instructions

- **With Compatible ESP32 Hardware:** Open [https://voxera-494d7.web.app](https://voxera-494d7.web.app) in Chrome or Edge, click **Enable Voice Audio**, click **Connect Glove**, select **Voxera-Glove**, hold all fingers flat to arm neutral (`G:0`), and perform calibrated gestures (`G:1`–`G:5`).
- **Without Hardware (Demo & Accessibility Mode):** Use **Quick Phrases**, the custom phrase composer, or click **Demo** in the header to trigger simulated `G:1`–`G:5` packets, flex preview bars, and voice synthesis directly in the browser.

---

## Browser Compatibility

| Feature | Desktop Chrome / Edge | Android Chrome | Firefox / Safari / iOS |
|---|---|---|---|
| Web Bluetooth (`Connect Glove`) | Supported (`https://` / `localhost`) | Supported (`https://`) | Not supported (shows non-blocking warning) |
| Web Speech API Voice Output | Browser & OS voice dependent | Browser & OS voice dependent | Click-triggered where OS voices exist; background loops may be blocked |
| Demo Mode, Quick Phrases & Builder | Supported | Supported | Supported |

> **Speech & Testing Status Note:** Speech output depends entirely on the browser's **Web Speech API** (`window.speechSynthesis`) and installed system voices; voice availability, offline behavior, and sound quality vary across browsers and operating systems. Cross-browser and Linux compatibility entries above reflect documented browser platform behavior and have **not** been hardware- or cross-OS-verified beyond Windows desktop Chromium DOM checks and Ubuntu CI build/unit-test runs. Displayed text and diagnostics remain unaffected if speech synthesis is unavailable.

---

## Known Limitations

- **Missing Exhibition Sketch & Hardware Access:** The physical glove was submitted to the college and the original `.ino` sketch is missing from this workspace; post-exhibition updates to the snap-to-value thresholds (`SNAP_GESTURE_CONFIG`) are verified through automated unit/mock tests and live web builds, not re-verified on physical sensors.
- **Static Calibration Sensitivity:** Flex sensors drift across bends, battery voltages, and hand fit; different users or rebuilt gloves require updating `SNAP_GESTURE_CONFIG`.
- **Single-Glove Flex Constraints:** Static flex sensing cannot reliably isolate multi-finger signs sharing similar curl profiles or signs requiring palm orientation/two hands.
- **No Automated Browser BLE Tests:** Automated unit tests cover packet parsing, snap matching, stability state transitions, and a mocked `VoxeraBleClient`; they do not test physical ESP32 radio hardware.

---

## Future Roadmap

- **V2 (Reliability & Personalization):** Guided browser ADC calibration profile storage, custom gesture-to-phrase bindings, clean open-source ESP32 reference firmware, and battery telemetry.
- **V3 (Machine Learning Integration):** BLE telemetry CSV logging, multi-subject labeled flex datasets, EDA, Random Forest / SVM / k-NN baseline benchmarking, and embedded vs client-side inference evaluation.
- **V4 (Advanced Assistive Communication):** Dynamic sequential gestures, IMU orientation re-evaluation, larger empirically validated vocabulary, true multilingual translation, and mobile companion support.

Read the complete roadmap in [`Docs/ROADMAP.md`](./Docs/ROADMAP.md).

---

## Contributing

Contributions covering UI accessibility, calibration tooling, automated tests, hardware rebuild documentation, or V3 dataset pipelines are welcome. Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) before opening an issue or pull request.

---

## Contributors & Acknowledgements

Voxera was developed collaboratively by the **Voxera Team** as a first-year engineering project.

- **Project Development:** Wearable prototype integration, sensor testing, firmware experimentation, and interface design were carried out collaboratively by the **Voxera Team**.
- **Repository Maintainer:** [Ishan Somkuwar](https://github.com/Ishan-Somkuwar12) (`@Ishan-Somkuwar12`)

---

## License

This project is licensed under the **[MIT License](./LICENSE)** (`Copyright (c) 2026 Ishan Somkuwar and Voxera Contributors`). See [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) for source/bundle third-party attributions, or view the live bundled runtime notices served alongside the deployed website at [https://voxera-494d7.web.app/THIRD_PARTY_NOTICES.txt](https://voxera-494d7.web.app/THIRD_PARTY_NOTICES.txt).
