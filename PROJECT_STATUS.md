# Voxera (SignSpeak) — Project Status

**Last Updated:** 2026-12-01  
**Current Phase:** Phase 1 Complete (Simulated Frontend) / Phase 2 Pending Architecture Approval  
**Workspace Root:** `C:\Voxera`

---

## 1. System Overview & Target Hardware

Voxera is an assistive sign-to-voice translation system pairing an ESP32 smart glove with the **SignSpeak** web dashboard (`website/`).

**Confirmed Hardware Stack:**
- **MCU:** ESP32 WROOM-32 (Wi-Fi + Classic Bluetooth / BLE 4.2)
- **Sensors:** Flex sensors (5 fingers) + MPU6050 (6-axis IMU)
- **Onboard Audio:** DFPlayer Mini + audio amplifier + speaker (standalone glove voice output)
- **Power:** Charging module

**Web Frontend Stack (`website/package.json`):**
- React `^19.3.1` + React DOM `^19.3.1`
- Vite `^8.3.6` + TypeScript `~7.0.2`
- Tailwind CSS `^3.4.19`
- Radix UI primitives (`slot`, `slider`, `switch`, `tabs`, `tooltip`), `class-variance-authority`, `clsx`, `tailwind-merge`
- `lucide-react` `^1.77.0`
- `firebase` `^13.4.0` (installed; runtime usage currently commented out)

---

## 2. Current Architecture

```text
website/src/
├── pages/Dashboard.tsx              # Composes header, left hero/phrase/demo, right 4-tab sidebar
├── components/
│   ├── layout/Header.tsx            # Brand wordmark, Demo Mode badge, connection pill, theme toggle
│   ├── dashboard/
│   │   ├── TranslationDisplay.tsx   # Live aria-live="polite" output, copy, TTS controls, confidence/latency
│   │   ├── PhraseBuilder.tsx        # Sentence chip composer, Shift+Backspace undo, Shift+Space speak
│   │   ├── DemoPanel.tsx            # 5 simulated gestures + keyboard hotkeys 1–5
│   │   ├── DeviceStatus.tsx         # Connection card + simulated flex/IMU telemetry preview
│   │   ├── TranslationHistory.tsx   # Up to 50 timestamped items + audio replay
│   │   ├── GestureLibrary.tsx       # 20 gestures across 9 categories + search + Play trigger
│   │   └── VoiceSettings.tsx        # Engine (Web Speech / ElevenLabs), voice, speed, volume, toggles
│   └── ui/                          # Badge, Button, Card, Input, Select, Slider, Switch, Tabs, Tooltip
├── hooks/
│   ├── useGestureData.ts            # Gesture state, history, phrase buffer, deviceStatus & simulated telemetry
│   ├── useSpeech.ts                 # Web Speech API, Web Audio chime, optional ElevenLabs fetch client
│   ├── useSettings.ts               # Persisted app/voice settings ('voxera-settings')
│   └── useTheme.ts                  # Light/dark DOM class & persistence ('signspeak-theme')
├── services/
│   └── firebase.ts                  # Commented-out Firebase RTDB stub (export {};)
└── lib/
    ├── constants.ts                 # 20 SUPPORTED_GESTURES, 5 DEMO_GESTURES, languages, ElevenLabs presets
    └── utils.ts                     # cn() Tailwind class helper
```

**Data Acquisition Boundary:**  
All UI components read from `Dashboard.tsx`, which consumes `useGestureData()`. Replacing or augmenting simulated data requires connecting a transport hook/service (`Web Bluetooth` or `Firebase RTDB`) to call `pushGesture(label, confidence, 'device', latencyMs)` and `setDeviceStatus(...)`.

---

## 3. Completed Features (Phase 1)

- Responsive two-column SignSpeak dashboard with light and dark themes
- Accessible `aria-live="polite"` translation hero with `Simulated Data` vs `ESP32 Live` visual distinction
- Demo Mode (`Hello`, `Thank You`, `Yes`, `No`, `I Need Help`) with hotkeys `1`–`5`
- Phrase Builder (`PhraseBuilder.tsx`) with copy, backspace, clear, and full-sentence TTS
- Browser-native Web Speech API synthesis (`useSpeech.ts`) with language, system voice, speed, volume, auto-speak, loading/error states, and Web Audio recognition chime
- Translation history (`localStorage` key `voxera-history`, max `50` entries) with replay and clear
- Searchable 20-gesture library with category counts and per-gesture `Play` trigger
- Offline device status card + simulated 5-finger flex and 6-axis IMU preview bars

---

## 4. Pending / Unimplemented Features

| Area | Status | Notes |
|---|---|---|
| **GitHub Initial Commit & Push** | Pending user action | Repo initialized at `C:\Voxera` (`main`); `0` commits; remote `origin` points to `https://github.com/Ishan-Somkuwar12/Voxera.git`. |
| **Live ESP32 Connectivity** | Not implemented | Connectivity path under evaluation: Direct Web Bluetooth (BLE) vs Firebase RTDB. |
| **ESP32 Firmware** | Empty (`Firmware/`) | No `.ino` / `.cpp` / PlatformIO code written yet. |
| **Hardware Documentation** | Empty (`Docs/`) | No schematic, pinout, or gesture calibration specs written yet. |
| **Firebase RTDB / Auth / Hosting** | Inactive / Unconfigured | `firebase.ts` is commented out; no `.env.local`, `firebase.json`, `.firebaserc`, or RTDB rules exist; `firebase` CLI not installed. |
| **ElevenLabs Live Verification** | Unverified | Browser-side `fetch` exists in `useSpeech.ts`, untested with an API key; no backend proxy exists. |

---

## 5. Known Issues & Technical Debt

1. **Client-Side ElevenLabs API Key Storage:** `useSettings.ts` stores `elevenLabsApiKey` in plaintext `localStorage` and `useSpeech.ts` sends it directly from browser JS (`xi-api-key` header). Also `rate` and `pitch` sliders are not sent to ElevenLabs (`stability: 0.5`, `similarity_boost: 0.75` are fixed), and `elevenLabsVoiceId` should be URI-encoded if customized.
2. **Browser Autoplay Gate for Live Hardware TTS:** Browsers block `speechSynthesis` and `AudioContext` until a user interaction occurs; a live hardware mode needs an explicit `"Enable Voice Output"` click/unlock indicator on connection.
3. **Unused Exported Helpers in `useGestureData.ts`:** `toggleDeviceConnection`, `setDeviceStatus`, and `addCustomWordToPhrase` exist but are not wired to UI yet.
4. **Unused Dependencies in `website/package.json`:** `@radix-ui/react-dialog`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, and `@radix-ui/react-separator` are unused in `src/`.
5. **Documentation & Starter Residue:** `website/README.md` predates the `26-11-2026` UI redesign (`PhraseBuilder`, telemetry preview, ElevenLabs UI); unused starter files (`src/App.css`, `src/assets/*`) and ignored stale folders (`/Voxera/`, `/cVoxerawebsite/`) remain on disk.
6. **Config Minor Notes:** `useTheme.ts` stores theme in `'signspeak-theme'`, whereas `AppSettings` in `useSettings.ts` carries an unused `theme` property. `tsconfig.app.json` has `noUnusedLocals: false` and `noUnusedParameters: false`. `oxlint` reports 2 fast-refresh warnings for `buttonVariants` and `badgeVariants`.

---

## 6. Next Steps (Awaiting Architecture Approval)

1. **Create Initial Git Commit & Push to Private GitHub Repo:** Stage verified files from `C:\Voxera`, confirm remote state safely (without overwriting remote history), and push `main`.
2. **Select Connectivity Architecture:** Decide between **Direct ESP32 BLE (Web Bluetooth)** (recommended for direct browser-to-glove pairing alongside DFPlayer Mini standalone audio) vs **Firebase RTDB** (for remote/cloud sync), or BLE first with RTDB optional later.
3. **Implement Selected Connectivity Layer (Incremental):**
   - Add transport service (`src/services/ble.ts` or uncomment `src/services/firebase.ts`)
   - Subscribe inside `useGestureData.ts` feeding `pushGesture(..., 'device')` and live `setDeviceStatus(...)`
   - Wire connect/disconnect controls and audio-unlock UX in `DeviceStatus.tsx`
4. **Develop ESP32 WROOM-32 Firmware (`Firmware/`):** Implement flex + MPU6050 reading, gesture classification, DFPlayer Mini playback, and BLE GATT / RTDB telemetry output.
5. **Hardware End-to-End Test & Security Hardening:** Validate physical glove → browser → TTS flow, move ElevenLabs behind a proxy if retained, and clean up unused packages/docs.
