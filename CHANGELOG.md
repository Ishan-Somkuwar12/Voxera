# Changelog

All notable changes to Voxera are documented in this file based on verified repository history and post-exhibition updates.

## [Unreleased] — Phases P0–P4: Accessibility, Interface Redesign, Voice Reliability & Personalization

### Added
- **Gesture Reference Studio (`GestureLibrary.tsx` & `HandPostureSvg.tsx`):** Visual single-glove reference cards across all 20 documented poses with category filtering and quick test actions.
- **Voice & Preferences Drawer (`VoiceSettingsDrawer.tsx`):** Slide-over configuration drawer with an **Active Voice** summary card, Speech Pitch (`0.5×–2.0×`) tuning, default reset, inline voice/status badges, and reliable `Escape` focus restoration.
- **Personalization & Versioned Persistence (`personalPhrases.ts`, `usePersonalPhrases.ts`, `historyStorage.ts`):** Add, categorize (`Daily`, `Core`, `Needs`, `Urgent`, `People`), filter, edit, delete with accessible non-blocking Undo, and pin **Favourites** across both built-in `QUICK_PHRASES` and custom phrases with corruption recovery.
- **Sentence Composer Integration (`PhraseBuilder.tsx`):** Quiet quick-insert custom-phrase chips inside Sentence Composer plus one-click saving of composed sentences to Custom Phrases.
- **Speech Lifecycle & Chunking (`useSpeech.ts`):** Explicit `SpeechStatus` state machine (`idle`, `starting`, `speaking`, `stopped`, `completed`, `error`), monotonic session/attempt cancellation tokens preventing overlap/stale callbacks, and punctuation-preserving chunking for long phrases.
- **Release Documentation, Notices & History Hygiene:** Added `website/tests/personalPhrases.test.mjs`, expanded `website/tests/speech.test.mjs` (`22` total passing tests), updated third-party notices for bundled `@radix-ui/react-dialog` dependencies, `tslib`, and `DM Sans` / `Manrope` / `JetBrains Mono` runtime typography, captured current `Docs/screenshots/`, and purged the previously removed unverified audio binaries across reachable Git history (`v1.0.0` and `main`) via `git-filter-repo`.

### Changed
- **Accessibility & Contrast (P0–P1):** Enforced `44×44px` minimum primary touch targets, visible `:focus-visible` indicators, WCAG AA cool-slate & cobalt tokens across Light and Dark modes, `Skip to main content` link, and Radix Focus-trapped Full-Screen display.
- **Motion & Interface Composition (P2–P3):** Rebuilt layout around **Speak**, **Gestures**, and **Diagnostics** workspaces, refined responsive headers (`375px` / `768px` / `1280px`), animated speech waveform tied strictly to active playback, and `prefers-reduced-motion` support.

## [1.0.2] — MIT License, Attribution Notices & Native Web Speech Hygiene

### Added
- Root [`LICENSE`](./LICENSE) applying the MIT License (`Copyright (c) 2026 Ishan Somkuwar and Voxera Contributors`).
- Comprehensive [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) and published runtime `website/public/THIRD_PARTY_NOTICES.txt` documenting runtime and build-time dependency licenses.

### Changed
- Standardized browser speech synthesis exclusively on the native **Web Speech API** (`window.speechSynthesis` + `SpeechSynthesisUtterance` in `website/src/hooks/useSpeech.ts`) with automatic local voice selection, sentence-case normalization, autoplay unlock, and watchdog recovery.
- Replaced the Vite template `website/public/favicon.svg` with Voxera's custom indigo hand-and-wave SVG mark matching `Header.tsx`.

### Removed
- Removed the 25 unverified `.mp3` audio clips (`website/public/audio/`) along with `AUDIO_ASSET_MAP` and hybrid MP3 playback branching to ensure clean MIT licensing hygiene.

## [1.0.1] — Privacy & Attribution Cleanup

### Changed
- Replaced individual team member cards and personal attribution in `TeamFooter.tsx` and documentation with collective acknowledgment of the Voxera Team (`"Voxera was developed collaboratively as a first-year engineering project."`).
- Designated repository maintainer attribution explicitly without exposing teammate personal information.

## [1.0.0] — Exhibition Prototype (Final Software Baseline)

> Note: Physical hardware was submitted to the college following the exhibition. Software verification (`oxlint`, `tsc -b`, automated Node unit/mock-BLE tests, production Vite bundle, and live Firebase Hosting UI verification) completed; post-exhibition hardware-in-the-loop verification could not be repeated without physical glove access.

### Added
- **Direct Web Bluetooth BLE Integration (`website/src/services/ble.ts`)**: Pairing with `"Voxera-Glove"` (`a7d40001-9f0b-4c89-b3af-6b12b5e20401` / `a7d40002-9f0b-4c89-b3af-6b12b5e20401`), UTF-8 notification decoding, manual disconnect, unexpected disconnect detection, one-click reconnect, and browser compatibility warnings.
- **Snap-to-Value Calibration & Stability State Machine**: Configurable `SNAP_GESTURE_CONFIG` thresholds (`bentBelow`), snap targets (`straightVal`, `bentVal`), `±100` tolerance matching, 3-consecutive packet stability tracking (`stepSnapGestureTracker`), and neutral (`G:0` `ALL FINGERS STRAIGHT`) gating before triggering speech or accepting duplicate phrases.
- **Hexadecimal 12-bit Telemetry Decoding**: Strict validation and decoding of `F:%03X%03X%03X%03X%03X` payloads into raw ADC values, snapped ADC values, and clamped bend percentages (`DeviceStatus.tsx` and `DiagnosticsPanel.tsx`).
- **Speech Output Baseline (`website/src/hooks/useSpeech.ts`):** Added Web Speech API (`window.speechSynthesis`) playback, autoplay unlock, watchdog retry recovery, and Diagnostics speech logging *(note: temporary exhibition audio clips originally committed alongside this baseline were later removed from HEAD and purged from reachable Git history for license hygiene)*.
- **Enhanced Demo Mode & Quick Actions (`DemoPanel.tsx`)**: Simulated `G:1`–`G:5` firmware presets alongside keyboard-accessible quick demos (`1`–`5`) and Auto Loop preview mode.
- **Project Credits & Community Structure**: Added `TeamFooter.tsx`, comprehensive `Docs/` reference suite, `.github/workflows/ci.yml`, GitHub templates, and automated `node:test` suites (`website/tests/`).

### Changed
- Updated gesture `G:5` phrase mapping and voice output from `I AM DOOM` to `THANK YOU`.
- Updated UI and Diagnostics to support 5 flex sensors only (removed all MPU6050/IMU orientation references).
- Tightened TypeScript strictness (`noUnusedLocals`, `noUnusedParameters`) and removed unused Vite starter template assets.

### Removed
- Removed MPU6050 / orientation telemetry placeholders, unused starter assets, and ElevenLabs integration remnants.

## [0.3.0] — Phase 2.5 Visual & Accessibility Refinement (`9516a8c`)

### Changed
- Refined SignSpeak UI into a compact neutral surface palette with indigo accents across light and dark modes (`Inter` + `Manrope`).
- Separated **Communication Mode** (large live display, Quick Phrases, Phrase Builder, Full-Screen view) from **Diagnostics Mode** (device telemetry, logs, and calibration info).
- Categorized 20 single-glove flex gesture library entries into Core Candidate, Experimental, and Planned.

## [0.2.0] — Phase 2 Firebase Hosting Setup (`61f629b`)

### Added
- Configured Firebase Hosting (`website/firebase.json`, `website/.firebaserc`) for Spark free plan project `voxera-494d7` and deployed to `https://voxera-494d7.web.app`.

## [0.1.0] — Phase 1 Initial Dashboard & Repository (`532c57a`)

### Added
- Initial React + TypeScript + Vite SignSpeak dashboard with Manual Quick Phrases, Phrase Builder, Demo Mode, History, and browser Web Speech controls.
