# Voxera (SignSpeak) — Project Status

**Last Updated:** 2026-12-13  
**Current Milestone:** `v1.0.0 — Exhibition Prototype` (Post-Exhibition Repository Release)  
**Workspace Root:** `C:\Voxera`  
**Live Deployment (Firebase Hosting Spark):** https://voxera-494d7.web.app/ (`voxera-494d7`)  
**GitHub Repository:** https://github.com/Ishan-Somkuwar12/Voxera

---

## 1. System Overview & Hardware Status

Voxera pairs an ESP32 wearable glove concept with the **SignSpeak** web interface (`website/`). Following completion of our college exhibition, the physical prototype glove was submitted to the college.

**Confirmed V1 Prototype Hardware:**
- **MCU:** ESP32 WROOM-32 DevKit V1 (`"Voxera-Glove"` BLE GATT server)
- **Sensors:** 5 flex sensors on ESP32 ADC1 GPIO **`32, 33, 34, 35, 36`** (`[Thumb, Index, Middle, Ring, Little]`); MPU6050 / IMU permanently removed
- **Audio Hardware:** DFPlayer Mini + audio amplifier/booster + speaker
- **Power:** Battery + charging module
- **USB Web Serial:** Not implemented in the V1 web dashboard (uses direct Web Bluetooth BLE)

**Frontend & Hosting Stack (`website/`):**
- React `^19.3.1`, TypeScript `~7.0.2`, Vite `^8.3.6`, Tailwind CSS `^3.4.19`, Radix UI primitives, Lucide React
- Voice Engine: Browser-native Web Speech API (`window.speechSynthesis` + `SpeechSynthesisUtterance`, with autoplay unlock and watchdog fallback) — zero paid APIs or unverified third-party `.mp3` clips
- Hosting: Static SPA on Firebase Hosting (`website/firebase.json`, `website/.firebaserc`, free Spark plan); `website/src/services/firebase.ts` remains an inactive commented-out stub (`export {};`)

---

## 2. Implemented & Verified Software Capabilities

- **Web Bluetooth BLE Client (`website/src/services/ble.ts`):**
  - Manual pairing to `Voxera-Glove` (`Service: a7d40001-9f0b-4c89-b3af-6b12b5e20401`, `Characteristic: a7d40002-9f0b-4c89-b3af-6b12b5e20401`, `Read` + `Notify`, UTF-8 `TextDecoder`).
  - `TEST:HELLO` connection check, disconnect / unexpected drop detection, one-click `reconnect()`, and browser compatibility warnings.
- **Snap-to-Value Pipeline (`SNAP_GESTURE_CONFIG` & `stepSnapGestureTracker`):**
  - Strict hexadecimal 12-bit telemetry parser (`/^F:([0-9A-Fa-f]{15})$/`), single-frame snapping via `bentBelow`, uniqueness table match (`tolerance = 100`), 3-packet consecutive stability requirement (`stabilityCount = 3`), neutral-first interlock (`G:0 ALL FINGERS STRAIGHT`), and duplicate/unknown (`G:X`) speech suppression.
  - Updated `G:5` phrase and speech mapping across UI and BLE parser to **`THANK YOU`**.
- **Communication & Diagnostics Dashboard (`website/src/pages/Dashboard.tsx`):**
  - Displays live raw ADC values alongside separate snapped ADC readouts in `DeviceStatusCard` and `DiagnosticsPanel`.
  - Preserves Communication Mode, Phrase Builder, Quick Phrases, Enhanced Demo Mode (`1`–`5` & `G:1`–`G:5` presets), Light/Dark themes, and `TeamFooter`.
- **Automated Software Verification & CI:**
  - `.github/workflows/ci.yml` + `website/tests/ble.test.mjs` & `website/tests/speech.test.mjs` (`15` passing unit/protocol tests via `pnpm test`), `oxlint`, strict `tsc -b` (`noUnusedLocals` & `noUnusedParameters` enabled), and `vite build`.

---

## 3. Known Gaps & Post-Exhibition Constraints

1. **Missing ESP32 Firmware File:** `Firmware/voxera_glove/voxera_glove.ino` is absent from the workspace after hardware submission (documented transparently in `Firmware/README.md`).
2. **Hardware Verification Frozen:** Because the assembled glove was submitted to the college, physical end-to-end validation of the post-exhibition `SNAP_GESTURE_CONFIG` thresholds cannot be performed until hardware is rebuilt or returned.
3. **Hardware Photos Unavailable:** No chassis or wiring photographs exist in the workspace (`Docs/assets/` contains live website screenshots only).
4. **Licensing & Notices:** Published under the [MIT License](./LICENSE) (`Copyright (c) 2026 Ishan Somkuwar and Voxera Contributors`) alongside [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

## 4. Reference Runbook

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
cd C:\Voxera\website
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For full documentation, see [`README.md`](./README.md) and [`Docs/`](./Docs/).
