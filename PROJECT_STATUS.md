# Voxera (SignSpeak) — Project Status

**Last Updated:** 2026-12-23  
**Current Milestone:** `Phase P0–P4 Release Preparation` (Accessibility, Interface Redesign, Voice Reliability & Personalization)  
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
- React `^19.3.1`, TypeScript `~7.0.2`, Vite `^8.3.6`, Tailwind CSS `^3.4.19`, Radix UI primitives (`Dialog`, `Slider`, `Switch`, `Tooltip`, `Slot`), Lucide React
- Voice Engine: Browser-native Web Speech API (`window.speechSynthesis` + `SpeechSynthesisUtterance`) with punctuation-preserving chunking, session-locked overlap protection, explicit status lifecycle (`idle | starting | speaking | stopped | completed | error`), autoplay unlock, and watchdog fallback — zero paid APIs or external audio clips
- Hosting: Static SPA on Firebase Hosting (`website/firebase.json`, `website/.firebaserc`, free Spark plan); `website/src/services/firebase.ts` remains an inactive commented-out stub (`export {};`)

---

## 2. Implemented & Verified Software Capabilities

- **Web Bluetooth BLE Client (`website/src/services/ble.ts`):**
  - Manual pairing to `Voxera-Glove` (`Service: a7d40001-9f0b-4c89-b3af-6b12b5e20401`, `Characteristic: a7d40002-9f0b-4c89-b3af-6b12b5e20401`, `Read` + `Notify`, UTF-8 `TextDecoder`).
  - `TEST:HELLO` connection check, disconnect / unexpected drop detection, one-click `reconnect()`, and browser compatibility warnings.
- **Snap-to-Value Pipeline (`SNAP_GESTURE_CONFIG` & `stepSnapGestureTracker`):**
  - Strict hexadecimal 12-bit telemetry parser (`/^F:([0-9A-Fa-f]{15})$/`), single-frame snapping via `bentBelow`, uniqueness table match (`tolerance = 100`), 3-packet consecutive stability requirement (`stabilityCount = 3`), neutral-first interlock (`G:0 ALL FINGERS STRAIGHT`), and duplicate/unknown (`G:X`) speech suppression.
  - Gesture `G:5` phrase and speech mapping uses **`THANK YOU`**.
- **P0–P4 Redesigned Dashboard (`Speak`, `Gestures`, `Diagnostics`, `VoiceSettingsDrawer`):**
  - Accessible navigation (`Skip to main content`, `>= 44×44px` touch targets, visible focus rings, `Escape` focus return on full-screen display and voice drawer, WCAG AA cool-slate/cobalt surfaces, reduced-motion support).
  - **Speak workspace:** Prominent translation stage with animated speech waveform, `Speak / Replay / Stop / Cancel` lifecycle sync, **Sentence Composer** (quiet custom-phrase quick-insert + `Save`, `Shift+Space`, `Shift+Backspace`), **Interactive Phrase Deck** (built-in phrases, **Pinned Favourites**, categorized **Custom Phrases** with edit & Undo-capable delete), and `Recent Utterances` history.
  - **Gestures workspace:** Visual Gesture Reference Studio (`HandPostureSvg` schematics + tier filters across 20 postures).
  - **Diagnostics workspace:** Live raw ADC and separate snapped ADC readouts alongside simulated `DemoPanel` presets (`1`–`5` & `G:1`–`G:5`), BLE logs, and Speech Engine diagnostics.
  - **Voice & Preferences Drawer:** Active Voice card, Speech Language & System Voice pickers, Speed (`0.5×–2.0×`), Pitch (`0.5×–2.0×`), Volume (`0%–100%`), default reset, and Test/Stop preview.
- **Automated Software Verification & CI:**
  - `.github/workflows/ci.yml` + `website/tests/ble.test.mjs`, `website/tests/personalPhrases.test.mjs`, and `website/tests/speech.test.mjs` (**`22`** passing tests via `pnpm test`), `oxlint` (`0` errors/warnings), strict `tsc -b`, and `vite build`.

---

## 3. Known Gaps & Release Safeguards

1. **Missing ESP32 Firmware File:** `Firmware/voxera_glove/voxera_glove.ino` is absent from the workspace after hardware submission (documented transparently in `Firmware/README.md`).
2. **Hardware Verification Frozen:** Physical hardware validation of post-exhibition thresholds (`SNAP_GESTURE_CONFIG`) cannot be repeated without physical glove access.
3. **Git History Cleanup & College IP Note:** All 25 unverified `.mp3` clips (`website/public/audio/`) were removed from reachable Git commits and rewritten tag `v1.0.0` (`5839fecf` → `fda1c74`) via `git-filter-repo` (`0` `.mp3` objects reachable; pre-rewrite backup preserved outside Git tracking). Teammate consent for open-source MIT maintenance is confirmed by the maintainer; college IP / student-work policy remains unconfirmed (maintainer chose to proceed accepting the unresolved institutional IP risk, which does not represent a waiver of any institutional rights).
4. **Licensing & Notices:** Configured under the [MIT License](./LICENSE) alongside [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) and bundled `website/public/THIRD_PARTY_NOTICES.txt`.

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
