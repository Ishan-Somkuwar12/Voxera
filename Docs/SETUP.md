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

```powershell
# Windows PowerShell only (if script execution policy blocks pnpm/firebase scripts):
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

cd C:\Voxera\website
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:5173/`.

### Quality Checks & Automated Tests

```powershell
cd C:\Voxera\website
pnpm lint       # Oxlint static rules across src/
pnpm typecheck  # Strict TypeScript build checks (tsc -b)
pnpm test       # Node unit tests for BLE packet parsing, snap calibration, stability & voice selection
pnpm build      # Production TypeScript check + Vite bundle -> dist/
pnpm preview    # Serve production dist/ locally
```

---

## Using Without Physical Glove Hardware (Demo Mode)

Because the V1 physical glove was submitted to the college after our exhibition, Demo Mode and Manual Controls allow complete exploration in any modern browser:

1. Click **Enable Voice Audio** (or click anywhere) so browser audio autoplay unlocks.
2. Use **Quick Phrases** or the custom text box on the right in **Communication Mode**.
3. Click **Demo** in the header to launch **Simulated Gestures**:
   - Press keyboard shortcuts **`1`–`5`** or click `Hello`, `Thank You`, `Yes`, `No`, `I Need Help`.
   - Click firmware simulation buttons **`G:1`–`G:5`** (`CALL THE POLICE`, `NEED HELP`, `I AM MUTE`, `NEED WATER`, `THANK YOU`).
   - Toggle **Start Auto Loop** to cycle simulated presets cleanly.
4. Switch to **Diagnostics** to inspect simulated 5-finger flex percentages, `Last Raw ADC`, speech logs, voice selector, and BLE protocol metadata.

---

## Deploying to Firebase Hosting (Spark Free Plan)

Firebase Hosting is pre-configured in [`website/firebase.json`](../website/firebase.json) and [`website/.firebaserc`](../website/.firebaserc) for project **`voxera-494d7`**. No backend services, Cloud Functions, or paid plans are needed.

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

Live deployment URL: **https://voxera-494d7.web.app/**
