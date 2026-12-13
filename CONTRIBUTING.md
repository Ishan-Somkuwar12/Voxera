# Contributing to Voxera

Thank you for your interest in **Voxera (SignSpeak)** — an assistive gesture-to-voice web application and wearable hardware prototype.

## Project Context & Hardware Status

The V1 prototype glove built for our college exhibition has been submitted to the college. Because maintainers do not currently have physical access to the assembled ESP32 + flex sensor hardware or the original flashed `.ino` sketch, day-to-day software contributions rely on:

- Local React/TypeScript development and **Simulated Demo Mode**
- Automated unit and protocol tests (`website/tests/*.test.mjs`, using mocked Web Bluetooth APIs)
- Browser inspection across light/dark modes and assistive accessibility checks

If you are reproducing the hardware or extending firmware/ML support externally, please keep simulated or theoretical capabilities clearly separated from physically tested results.

## Development Workflow

1. Fork this repository and clone your fork locally.
2. Create a clean feature branch from `main` (for example, `feat/custom-gesture-profiles` or `docs/wiring-notes`).
3. Install dependencies from `website/` using **pnpm** (never introduce competing lockfiles such as `package-lock.json` or `yarn.lock`):

```bash
cd website
pnpm install --frozen-lockfile
pnpm dev
```

4. Before committing, verify all local quality gates pass cleanly inside `website/`:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

5. Stage only relevant changes, use Conventional Commit messages (for example `feat:`, `fix:`, `docs:`, `test:`, `chore:`), and open a Pull Request against `main`.

## Coding & Documentation Guidelines

- Keep `website/src/services/ble.ts` as the single source of truth for agreed BLE UUIDs, `SNAP_GESTURE_CONFIG`, hexadecimal frame validation, and `BLE_GESTURE_MAP`.
- Do not fabricate sensor measurements, physical accuracy percentages, ML metrics, or hardware test claims.
- Keep **Simulated Demo Mode**, **Manual Quick Phrases**, **BLE Connection Test (`TEST:HELLO`)**, and **Live ESP32 Hardware** states strictly labeled in both UI badges and logs.
- Never introduce paid third-party TTS APIs or commit secrets, `.env` files, or Firebase service account credentials.
- Preserve accessibility attributes (`aria-live`, keyboard focus indicators, 44px+ primary touch targets, WCAG contrast tokens).

## Where to Contribute

See [`Docs/ROADMAP.md`](./Docs/ROADMAP.md) and open GitHub Issues for candidate areas in V2 (reliability & calibration UX) and V3 (sensor dataset collection & ML classification experiments).
