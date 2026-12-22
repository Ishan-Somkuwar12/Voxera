# Local Setup, Testing & Deployment Guide

Follow these steps to run **Voxera SignSpeak** locally, execute software verification, or deploy to Firebase Hosting.

---

## Prerequisites

- **Node.js:** `^20.19.0` or `>=22.12.0` (verified on `v26.13.1`; CI targets `22.x` LTS)
- **Package Manager:** `pnpm` (`12.x` recommended to match `website/pnpm-lock.yaml`; `npm i -g pnpm`)
- **Browser (for BLE):** Desktop Google Chrome or Microsoft Edge over `https://` or `http://localhost`
- **Firebase CLI (deploy only):** `firebase-tools` (`npm i -g firebase-tools`)

---

## Local Development (`website/`)

**Windows (PowerShell):**

```powershell
# Windows PowerShell only (if script execution policy blocks pnpm/firebase scripts):
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

cd C:\Voxera\website
pnpm install --frozen-lockfile
pnpm dev
```

**Linux / macOS (Bash/Zsh):**

```bash
cd website
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:5173/`.

### Speech Synthesis & OS Voice Dependencies

Voice playback relies exclusively on your browser's **Web Speech API** (`window.speechSynthesis`) and the text-to-speech voices installed on your operating system or provided by the browser. Voice availability, naturalness, offline behavior, and language coverage vary depending on both browser and operating system:

- **Windows & macOS:** Typically ship OS voices exposed to Chrome, Edge, and Safari; voice counts and quality differ between browsers (for example, Edge Online voices vs. local Windows SAPI voices), and WebKit/iOS Safari can restrict speech calls outside direct click handlers (such as Demo Auto Loop).
- **Mobile (Android / iOS):** Relies on OS speech engines (`Google Speech Recognition & Synthesis` / Apple iOS voices) and strict user-activation rules.
- **Linux Testing Note:**
  - **Speech Output:** Open-source Chromium builds on Linux rely on `speech-dispatcher` paired with a local TTS engine (typically `espeak-ng`, and `--enable-speech-dispatcher` in some Chromium builds) to populate `window.speechSynthesis.getVoices()`, whereas proprietary Google Chrome may also use online voices when signed in. Minimal desktops, containers, and headless systems without local TTS backends still run the UI, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` normally without audible output.
  - **Linux Web Bluetooth Limitations:** Web Bluetooth on Linux requires **BlueZ `5.41+`** (`5.43+` recommended) accessible over D-Bus in your desktop session. Behavior depends on distro packaging and browser confinement rather than a single universal flag: sandboxed installs (such as Snap-packaged Chromium on some Ubuntu systems) may restrict BlueZ D-Bus access until the `bluez` plug interface is connected, and older or specific Linux Chromium builds may require enabling `chrome://flags/#enable-experimental-web-platform-features`. Native `.deb`/`.rpm` Chrome packages on modern PolicyKit/BlueZ desktops typically access `bluetoothd` without extra group configuration.
  - **Verification Scope:** Windows Chromium desktop/webview UI runs (`Microsoft` local SAPI English voices) and `ubuntu-latest` CI runs (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`) were executed directly. Physical ESP32 BLE pairing, Linux desktop Bluetooth/TTS audio, macOS, Safari, Firefox, and mobile hardware runs reflect documented platform behavior rather than hands-on verification in this release.

### Quality Checks & Automated Tests

```bash
cd website
pnpm lint       # Oxlint static rules across src/
pnpm typecheck  # Strict TypeScript build checks (tsc -b)
pnpm test       # Node unit tests for BLE packet parsing, snap calibration, custom phrase storage & speech lifecycle
pnpm build      # Production TypeScript check + Vite bundle -> dist/
pnpm preview    # Serve production dist/ locally
```

---

## Using Without Physical Glove Hardware (Demo Mode)

Because the V1 physical glove was submitted to the college after our exhibition, Demo Mode and Manual Controls allow complete exploration in any modern browser:

1. Click **Enable Voice Audio** (or click anywhere) so browser audio autoplay unlocks.
2. Use **Quick Phrases**, pin favourites (`Star`), create/edit categorized **Custom Phrases**, type a one-off phrase, or assemble multi-part lines inside **Sentence Composer** in the **Speak** workspace.
3. Click **Demo** in the header to launch **Simulated Gestures**:
   - Press keyboard shortcuts **`1`–`5`** or click `Hello`, `Thank You`, `Yes`, `No`, `I Need Help`.
   - Use **`Shift+Space`** / **`Shift+Backspace`** outside form inputs to speak or step back in **Sentence Composer**.
   - Click firmware simulation buttons **`G:1`–`G:5`** (`CALL THE POLICE`, `NEED HELP`, `I AM MUTE`, `NEED WATER`, `THANK YOU`).
   - Toggle **Start Auto Loop** to cycle simulated presets cleanly.
4. Open **Voice** (`Voice & Preferences` drawer) to inspect the active voice summary card, pick a system voice, adjust **Speed**, **Pitch**, or **Volume**, and run **Test Voice / Stop**.
5. Switch to **Gestures** (`Gesture Reference Studio`) to browse all 20 hand postures, or open **Diagnostics** to inspect simulated 5-finger flex percentages, `Last Raw ADC`, speech logs, and BLE protocol metadata.

---

## Deploying to Firebase Hosting (Spark Free Plan)

Firebase Hosting is pre-configured in [`website/firebase.json`](../website/firebase.json) and [`website/.firebaserc`](../website/.firebaserc) for project **`voxera-494d7`**. No backend services, Cloud Functions, or paid plans are needed.

**Windows (PowerShell):**

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
cd C:\Voxera\website

# First-time authentication
firebase.cmd login

# Verify production build + tests first
pnpm lint; pnpm typecheck; pnpm test; pnpm build

# Deploy static dist/ directory
firebase.cmd deploy --only hosting --project voxera-494d7
```

**Linux / macOS:**

```bash
cd website

# First-time authentication
firebase login

# Verify production build + tests first
pnpm lint && pnpm typecheck && pnpm test && pnpm build

# Deploy static dist/ directory
firebase deploy --only hosting --project voxera-494d7
```

Live deployment URL: **https://voxera-494d7.web.app/**
