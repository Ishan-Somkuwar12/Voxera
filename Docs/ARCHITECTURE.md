# Voxera System Architecture

Voxera combines a wearable ESP32 smart glove prototype with **SignSpeak**, a React + TypeScript assistive web application hosted on Firebase Hosting.

> **Hardware Availability Note:** The assembled glove was submitted to the college after our exhibition, and the flashed `.ino` firmware source file is not present in this repository. All client-side communication, telemetry decoding, UI views, and speech synthesis documented below are directly verified in [`website/src/`](../website/src/).

---

## End-to-End Pipeline

```mermaid
flowchart LR
    S["5 Flex Sensors<br/>GPIO 32, 33, 34, 35, 36"] --> E["ESP32 WROOM-32<br/>12-bit ADC + BLE GATT Server<br/>(Voxera-Glove)"]
    E -- "BLE Notify / Read (UTF-8)<br/>F:15hex, G:0..5, G:X, TEST:HELLO" --> B["Web Bluetooth Client<br/>src/services/ble.ts"]
    B --> P["Packet Parser & Snap Config<br/>SNAP_GESTURE_CONFIG<br/>src/services/ble.ts"]
    P --> T["3-Packet Stability & Neutral Gate<br/>stepSnapGestureTracker<br/>src/hooks/useGestureData.ts"]
    T --> D["Dashboard State<br/>src/pages/Dashboard.tsx"]
    M["Quick Phrases / Demo Mode<br/>Glove-Free Inputs"] --> D
    D --> UI["Communication & Diagnostics UI"]
    D --> TTS["Hybrid Speech Engine<br/>MP3 Assets -> Web Speech Fallback<br/>src/hooks/useSpeech.ts"]
    E -. "Planned / Offline Glove Audio" .-> HW["DFPlayer Mini + Amp + Speaker"]
```

---

## Subsystem Breakdown

### 1. Wearable Hardware Layer
- **Controller:** ESP32 WROOM-32 DevKit V1.
- **Sensors:** Five flex sensors wired to ESP32 ADC1 GPIO pins **`32, 33, 34, 35, 36`** (Thumb through Little). No MPU6050 / IMU is used.
- **Standalone Hardware Audio Modules:** DFPlayer Mini, audio booster/amplifier, and speaker are part of the physical glove build; the web dashboard handles browser-side speech independently over BLE.

### 2. Firmware Boundary
- `Firmware/` is presently documented via [`Firmware/README.md`](../Firmware/README.md) because `voxera_glove.ino` was not archived in the workspace before hardware submission.
- The frontend treats BLE notifications (`F:...`, `G:0`–`G:5`, `G:X`, `TEST:HELLO`) as its stable contract regardless of whether recognition runs on the MCU (`G:`) or client-side over raw telemetry (`F:`).

### 3. Web Bluetooth Transport (`website/src/services/ble.ts`)
- Implemented around `VoxeraBleClient` using browser `navigator.bluetooth`.
- Enforces **manual pairing only** via the **Connect Glove** action (`requestDevice` filtering for `Voxera-Glove` and service `a7d40001-9f0b-4c89-b3af-6b12b5e20401`).
- Subscribes to characteristic `a7d40002-9f0b-4c89-b3af-6b12b5e20401` notifications (`startNotifications()`), performs an optional initial `readValue()`, splits multi-line payloads on `\r` / `\n`, and tracks connection loss via `gattserverdisconnected` with one-click `reconnect()` recovery.
- **USB Serial:** Not implemented in the finalized V1 exhibition codebase. All hardware communication runs through Web Bluetooth BLE.

### 4. Telemetry Decoding, Snap Matching & State Machine
- Incoming `F:%03X%03X%03X%03X%03X` packets are strictly validated (`/^F:([0-9A-Fa-f]{15})$/`), decoded into five 12-bit integers (`0..4095`), normalized into `0–100%` bend readings (`rawAdcToBendPercent`), and snapped via `SNAP_GESTURE_CONFIG.bentBelow` -> `straightVal` / `bentVal`.
- Single-frame matches against `SNAP_GESTURE_CONFIG.gestures` (`tolerance = 100`) require exact uniqueness (`matches.length === 1`; 0 or ≥2 matches yield `Unknown gesture` / `G:X`).
- `stepSnapGestureTracker()` in `ble.ts` and `useGestureData.ts` enforces:
  1. **3-packet stability (`stabilityCount = 3`)** before emitting a state transition.
  2. **Neutral interlock (`G:0 ALL FINGERS STRAIGHT`)** required initially and after every recognized gesture before a subsequent gesture (`G:1`–`G:5`) triggers speech or history insertion.
  3. **Duplicate suppression** while holding a gesture steady and isolation of `G:X` (unknown) so it never unlocks neutral or speaks.

### 5. Frontend Dashboard (`website/src/`)
Built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v3**, **Radix UI**, and **Lucide React**:
- **Communication Mode:** High-contrast `aria-live="polite"` output (`TranslationDisplay`), Speak/Replay/Stop/Copy/Full-Screen actions, `PhraseBuilder`, `QuickPhrases`, custom phrase input, and tabbed `History` / `Gestures` (20 single-glove reference entries) / `Settings`.
- **Diagnostics Mode:** Real-time `DeviceStatusCard` (5-finger flex bars, raw ADC, separate `Snapped (T/I/M/R/L)` strip), simulated `DemoPanel` presets (`1`–`5` and `G:1`–`G:5`), BLE protocol state/UUID panel, `BLE Packet Log`, and `Speech Synthesis Log`.
- **State Persistence:** Uses browser `localStorage` (`voxera-settings`, `voxera-history`, `signspeak-theme`).
- **Source Provenance Badges:** Explicitly separates `ESP32 Live`, `Neutral · G:0`, `Unrecognized · G:X`, `BLE Connection Test`, `Simulated` (with mock-labeled metrics), and `Manual` inputs.

### 6. Hybrid Voice Output Engine (`website/src/hooks/useSpeech.ts`)
- **`hybrid` (default):** Matches normalized output phrases (and phrase-builder multi-word sequences) to pre-rendered `.mp3` assets in `website/public/audio/`, falling back seamlessly to browser `window.speechSynthesis` if an asset is missing or audio playback fails.
- **`audio`:** Pre-rendered neural MP3 playback only.
- **`webspeech`:** Native `SpeechSynthesisUtterance` first (scored local/natural voice selection via `resolveBestSpeechVoice`, watchdog timers for silent stalls, default-voice retry), with MP3 safety fallback.
- Tracks user-gesture unlock state (`audioUnlocked`) with a non-blocking **Enable Voice Audio** banner so asynchronous BLE notifications can trigger audio smoothly under Chromium autoplay restrictions.

### 7. Hosting & Cloud Status
- Hosted statically on **Firebase Hosting (Spark Free Plan)** via `website/firebase.json` (serving `website/dist` with SPA rewrites to `/index.html`).
- `website/src/services/firebase.ts` contains only an inactive commented-out Realtime Database stub (`export {};`); no backend API, database, authentication, or third-party paid TTS services are active.
