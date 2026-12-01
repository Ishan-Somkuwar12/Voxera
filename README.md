# Voxera — SignSpeak Smart Glove Project

> Real-time sign language to voice conversion using a smart glove and an AI-powered web interface.

## Overview

Voxera is a hardware + software system that translates sign language gestures into spoken words. The smart glove captures hand motion data and streams it to the **SignSpeak** web dashboard, which speaks the detected gesture aloud using the browser's Web Speech API.

```
Smart Glove  ──► Firebase Realtime DB  ──► SignSpeak Web App  ──► Audio Output
(Firmware)         (Cloud bridge)           (React + Vite)       (Web Speech API)
```

## Repository Structure

```
Voxera/
├── website/        # SignSpeak — React + Vite web dashboard (Phase 1 ✅)
├── Firmware/       # Microcontroller firmware for the smart glove (Phase 2)
└── Docs/           # Project documentation, circuit diagrams, BOM
```

## Phases

| Phase | Scope | Status |
|-------|-------|--------|
| **Phase 1** | SignSpeak web dashboard — demo mode, TTS, gesture library | ✅ Complete |
| **Phase 2** | Firmware + Firebase Realtime DB integration (live glove data) | 🔜 Planned |
| **Phase 3** | ML gesture recognition model, expanded vocabulary | 🔜 Planned |

---

## Phase 1 — SignSpeak Web Dashboard

Located in [`website/`](./website/). Full documentation in [`website/README.md`](./website/README.md).

### Quick Start

**Prerequisites:** Node.js ≥ 18, pnpm ≥ 8 (`npm i -g pnpm`)

```bash
cd website
pnpm install
pnpm dev        # → http://localhost:5173
```

### Features

- **Live translation dashboard** — large, readable translated text
- **Demo mode** — simulate Hello, Thank You, Yes, No, I Need Help gestures
- **Auto + manual text-to-speech** via Web Speech API (no paid APIs)
- **Device connectivity status** — ready for Firebase hardware integration
- **Translation history** — up to 50 entries with timestamps
- **Voice settings** — speed, volume, and language (10 languages)
- **Gesture library** — 20 gestures, searchable with category filters
- **Light / dark mode** — persisted across sessions
- **Simulated vs live data** — clearly distinguished with badges

### Tech Stack

| Tool | Purpose |
|------|---------|
| React 19 + Vite 8 | UI framework + build tooling |
| TypeScript | Type safety |
| Tailwind CSS v3 | Utility-first styling + dark mode |
| Lucide React | Icons |
| Web Speech API | Browser-native TTS |
| Firebase (stub) | Realtime DB — wired in Phase 2 |

---

## Phase 2 — Firebase Integration (Planned)

When the firmware is ready:

1. Enable `website/src/services/firebase.ts`
2. Add `.env.local` with your Firebase project credentials
3. Call `subscribeToGloveData` in `useGestureData.ts`
4. Live gesture readings will show a green **Live Device** badge instead of the amber **Simulated** badge

---

## Contributing

This is an academic/personal project. Issues and suggestions are welcome.

## License

MIT
