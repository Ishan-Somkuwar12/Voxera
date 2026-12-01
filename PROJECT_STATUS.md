# Voxera (SignSpeak) — Project Status

**Last Updated:** 2026-12-01  
**Current Phase:** Phase 2.5 Complete (UI/UX Refinement — Ready for Local Review before Phase 2.5 Redeploy)  
**Workspace Root:** `C:\Voxera`  
**Live Deployment (Phase 2 baseline):** https://voxera-494d7.web.app (`voxera-494d7`, Spark Free Plan)

---

## 1. System Overview & Target Hardware

Voxera is an assistive sign-to-voice translation system pairing an ESP32 smart glove with the **SignSpeak** web dashboard (`website/`).

**Confirmed Hardware Stack:**
- **MCU:** ESP32 WROOM-32 (Wi-Fi + Classic Bluetooth / BLE 4.2)
- **Sensors:** Flex sensors (5 fingers) + MPU6050 (6-axis IMU)
- **Onboard Audio:** DFPlayer Mini + audio amplifier + speaker (standalone glove voice output)
- **Power:** Charging module

**Web Frontend & Hosting Stack (`website/package.json`):**
- React `^19.3.1` + React DOM `^19.3.1`
- Vite `^8.3.6` + TypeScript `~7.0.2`
- Tailwind CSS `^3.4.19` (`Inter` body + `Manrope` headings; custom teal/navy light & dark palette)
- Radix UI primitives (`slot`, `slider`, `switch`, `tabs`, `tooltip`), `class-variance-authority`, `clsx`, `tailwind-merge`
- `lucide-react` `^1.77.0`
- `firebase` `^13.4.0` (installed; RTDB stub commented out)
- **Hosting:** Firebase Hosting (`firebase-tools` `15.37.0`, Spark plan, `website/firebase.json` + `website/.firebaserc`)

---

## 2. Current Architecture

```text
website/
├── .firebaserc                      # Default Firebase project alias -> voxera-494d7
├── firebase.json                    # Hosting config: public="dist", SPA rewrite -> /index.html
├── .gitignore                       # Ignores node_modules, dist, *.local, .firebase, firebase-debug*.log
└── src/
    ├── pages/Dashboard.tsx          # Communication Mode & Diagnostics Mode switcher + shared state
    ├── components/
    │   ├── layout/Header.tsx        # Custom Voxera mark, Communication/Diagnostics tabs, connection pill, theme toggle
    │   ├── dashboard/
    │   │   ├── TranslationDisplay.tsx # Live aria-live="polite" output, Speak/Replay/Copy, Full-Screen view, error notice
    │   │   ├── PhraseBuilder.tsx      # Sentence composer with Copy, Undo, Clear, Speak/Replay Phrase
    │   │   ├── QuickPhrases.tsx       # Glove-free manual quick phrases + custom phrase input
    │   │   ├── DemoPanel.tsx          # Diagnostics simulated gesture triggers (keys 1–5)
    │   │   ├── DeviceStatus.tsx       # Phase 3 BLE readiness, calibration slot, flex/MPU6050 telemetry preview
    │   │   ├── DiagnosticsPanel.tsx   # Event source metrics, speech diagnostics, BLE/calibration status
    │   │   ├── TranslationHistory.tsx # Up to 50 entries distinguishing Manual, Simulated, and ESP32 Live
    │   │   ├── GestureLibrary.tsx     # 20 single-glove reviewed gestures (Phase 3 Candidates/Experimental/Planned)
    │   │   └── VoiceSettings.tsx      # Engine, Speech Language (pronunciation only), voice, speed, volume, toggles
    │   └── ui/                      # Badge, Button (44px touch sizes), Card, Input, Select, Slider, Switch, Tabs, Tooltip
    ├── hooks/
    │   ├── useGestureData.ts        # 'manual' | 'simulated' | 'device' state, BLE readiness flags, history, phrase buffer
    │   ├── useSpeech.ts             # Web Speech API (race-safe cancel/speak + local-voice preference + error mapping)
    │   ├── useSettings.ts           # Persisted app/voice settings ('voxera-settings')
    │   └── useTheme.ts              # Light/dark DOM class & persistence ('signspeak-theme')
    ├── services/
    │   └── firebase.ts              # Commented-out optional cloud stub (not active; Phase 3 targets direct BLE)
    └── lib/
        ├── constants.ts             # Single-glove reviewed SUPPORTED_GESTURES, QUICK_PHRASES, DEMO_GESTURES
        └── utils.ts                 # cn() Tailwind class helper
```

**Data Acquisition Boundary:**  
All UI components read from `Dashboard.tsx`, which consumes `useGestureData()`. Phase 3 Web Bluetooth (BLE) will plug into `useGestureData()` via `pushGesture(label, confidence, 'device', latencyMs)` and `setDeviceStatus(...)` without redesigning the UI.

---

## 3. Completed Features

### Phase 1 — Frontend & GitHub Sync (Complete)
- Modular React + Vite + TypeScript dashboard, local persistence, Web Speech TTS, GitHub repo setup (`532c57a`).

### Phase 2 — Firebase Hosting Deployment (Complete)
- Configured `website/.firebaserc` (`voxera-494d7`) and `website/firebase.json` (`public: "dist"`, SPA rewrite) and deployed baseline (`61f629b`) to **https://voxera-494d7.web.app**.

### Phase 2.5 — UI/UX Refinement & Accessibility (Complete — Preview Channel)
- **Visual Identity:** Neutral surfaces (`#FAFAFA` / `#FFFFFF` light, `#121318` / `#191B22` dark) with refined indigo primary accents (`#4F46E5` / `#5E54EE`), `Inter` + `Manrope` typography, custom Voxera mark, minimal borders, zero glassmorphism/gradients, and `@media (prefers-reduced-motion: reduce)` support.
- **Communication Mode:** Compact two-column layout pairing the large translation hero (`Speak`/`Replay`/`Stop`/`Copy`/`Full Screen`) and `PhraseBuilder` (`Undo`/`Clear`/`Copy`/`Speak Phrase`) directly alongside `QuickPhrases` (`Manual` input usable without hardware) and `History`/`Gestures`/`Settings` tabs.
- **Diagnostics Mode:** Isolates all technical/phase indicators, simulated gesture controls (`1`–`5`), `DeviceStatusCard` with Flex & MPU6050 telemetry (`Simulated Preview` + `Reset`), `DiagnosticsPanel`, and Phase 3 BLE / calibration slots.
- **Truthful Data Distinction:** Separates `Manual Input`, `Simulated Data` (labeled as mock values, not hardware measurements), and future `ESP32 Live`; labels `Speech Language` accurately as pronunciation only.
- **Web Speech Robustness:** Fixes synchronous `cancel()`-then-`speak()` race, prefers local OS voices, retries once on voice failure, maps `synthesis-failed` and other codes to clear user guidance, and preserves text output if speech fails.
- **Single-Glove Gesture Library:** Reviews all 20 signs for single-glove (`ESP32` + flex + `MPU6050`) feasibility, marks `Phase 3 Candidates (5)` / `Experimental (10)` / `Planned (5)`, prioritizes urgent & basic needs, and avoids unvalidated ISL/ASL claims.
- **Accessibility:** `min-h-[44px]` touch controls, visible `:focus-visible` outlines, `aria-live="polite"` announcements, WCAG 2.2 AA contrast pairings.

---

## 4. Pending / Unimplemented Features

| Area | Status | Notes |
|---|---|---|
| **Phase 2.5 Hosting Redeploy** | Pending user review | Local preview on `http://localhost:5173/` ready; deploy after user sign-off. |
| **Phase 2.5 Git Commit & Push** | Pending user review | Stage, commit, and push Phase 2.5 changes to `origin/main`. |
| **Phase 3 Web Bluetooth (BLE)** | Structurally prepared | `src/services/ble.ts` + live `requestDevice`/GATT notifications to be implemented in Phase 3. |
| **ESP32 WROOM-32 Firmware** | Empty (`Firmware/`) | Flex + MPU6050 sampling, calibration, DFPlayer Mini playback, and BLE GATT server pending Phase 3. |
| **Hardware Documentation** | Empty (`Docs/`) | Schematics, pinout, and calibration guide pending Phase 3. |
| **ElevenLabs Live Verification** | Unverified / Opt-in | Retained only as optional fallback UI; untested with API key and requires proxy before production key use. |

---

## 5. Known Issues & Technical Debt

1. **Client-Side ElevenLabs Key Handling:** If a user enters an ElevenLabs key in optional Settings, it is stored in browser `localStorage` and sent client-side. Keep disabled by default or proxy via backend if ever adopted.
2. **Browser Autoplay Policy for Live Hardware Speech:** Browsers block unprompted speech before a user interaction; in Phase 3, clicking `"Connect ESP32 Glove"` will naturally satisfy this gesture gate.
3. **Unused Legacy Artifacts & Packages:** `@radix-ui/react-dialog`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, and `@radix-ui/react-separator` in `website/package.json`, `src/App.css`, `src/assets/*`, and ignored `/Voxera/` + `/cVoxerawebsite/` remain unused on disk.
4. **Config Minor Notes:** `tsconfig.app.json` still has `noUnusedLocals: false` and `noUnusedParameters: false`; `useTheme.ts` uses `'signspeak-theme'` while settings use `'voxera-settings'`.

---

## 6. Deployment Runbook (Firebase Hosting — Spark Plan)

```powershell
cd C:\Voxera\website
pnpm build
firebase.cmd deploy --only hosting
```

---

## 7. Next Steps (Phase 3)

1. Review Phase 2.5 locally and redeploy to Firebase Hosting (`firebase.cmd deploy --only hosting`).
2. Commit & push Phase 2.5 changes to GitHub (`main`).
3. Implement Phase 3 Web Bluetooth service (`src/services/ble.ts`), live sensor/gesture streaming in `useGestureData.ts`, and min/max flex sensor calibration UI.
4. Build and flash ESP32 WROOM-32 firmware in `Firmware/` (flex sensors + MPU6050 + DFPlayer Mini + BLE GATT server) and test end-to-end with physical hardware.
