# SignSpeak

> Real-time sign language to voice conversion interface for the SignSpeak smart glove project.

## Tech Stack

| Tool | Purpose |
|------|---------|
| **React 19** + **Vite 8** | UI framework + fast dev/build tooling |
| **TypeScript** | End-to-end type safety |
| **Tailwind CSS v3** | Utility-first styling with dark mode |
| **Lucide React** | Consistent icon set |
| **Web Speech API** | Browser-native text-to-speech (zero cost) |
| **Firebase** | Realtime Database stub — ready for Phase 2 |

## Features

| Feature | Status |
|---------|--------|
| Live translation dashboard | ✅ |
| Large, readable translated text (5xl / 6xl) | ✅ |
| Auto-speak on new gesture | ✅ |
| Manual speak / stop button | ✅ |
| Device connectivity status | ✅ |
| Translation history (up to 50 entries) | ✅ |
| Voice speed, volume & language settings | ✅ |
| Gesture library — 20 gestures, search + filter | ✅ |
| Demo mode — 5 simulated gestures | ✅ |
| Light / dark mode (persisted) | ✅ |
| Simulated vs live data distinction | ✅ |
| Firebase hardware integration | 🔜 Phase 2 |

## Setup

### Prerequisites

- **Node.js** ≥ 18
- **pnpm** ≥ 8 — install with `npm install -g pnpm`

### Install & Run

```bash
cd website
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
pnpm build      # TypeScript check + Vite bundle
pnpm preview    # Preview the production build locally
```

## Project Structure

```
src/
├── components/
│   ├── dashboard/            # Feature panels
│   │   ├── DemoPanel.tsx           – 5 gesture simulation buttons
│   │   ├── DeviceStatus.tsx        – Bluetooth/Wi-Fi connectivity card
│   │   ├── GestureLibrary.tsx      – Searchable gesture reference
│   │   ├── TranslationDisplay.tsx  – Large translated text + TTS controls
│   │   ├── TranslationHistory.tsx  – Timestamped history list
│   │   └── VoiceSettings.tsx       – Speed, volume, language, toggles
│   ├── layout/
│   │   └── Header.tsx              – Logo, device status pill, theme toggle
│   └── ui/                   # Reusable primitives
│       ├── Badge.tsx
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── Select.tsx
│       ├── Slider.tsx
│       └── Switch.tsx
├── hooks/                    # State & behaviour, decoupled from UI
│   ├── useGestureData.ts     – Gesture state + push/clear
│   ├── useSettings.ts        – Voice + app settings with localStorage
│   ├── useSpeech.ts          – Web Speech API wrapper
│   └── useTheme.ts           – Dark/light mode toggle + persistence
├── lib/
│   ├── constants.ts          – Gesture definitions, demo set, languages
│   └── utils.ts              – cn() Tailwind class merger
├── pages/
│   └── Dashboard.tsx         – Main page, composes all panels
├── services/
│   └── firebase.ts           – Firebase stub (commented, Phase 2 ready)
├── types/
│   └── index.ts              – Shared TypeScript interfaces
├── App.tsx
├── index.css                 – Tailwind directives + CSS variable theme
└── main.tsx
```

## Demo Mode

Click any button in the **Demo Gestures** strip:

1. The translated text updates instantly with an amber **Simulated** badge and confidence score.
2. If **Auto-speak** is on, the browser speaks the word aloud immediately.
3. The entry appears at the top of **Translation History** with a ⚡ icon.

Live hardware data will show a green **Live Device** badge and 🖥 icon instead.

## Firebase Integration (Phase 2)

1. Uncomment `src/services/firebase.ts` and fill in your project config.
2. Create `.env.local` in `website/`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

3. Import `subscribeToGloveData` into `useGestureData.ts` and call `pushGesture(label, confidence, 'device')` on each Firebase event.

## Browser Compatibility

The Web Speech API (text-to-speech) is supported in Chrome, Edge, Safari, and Firefox. If TTS is unavailable, the speak button is hidden automatically and a mute icon is shown.
