# Security Policy

## Scope & Architecture Security Model

Voxera (`https://voxera-494d7.web.app`) is a static client-side Single-Page Application (SPA) hosted on Firebase Hosting:

- **No Server Secrets or API Keys Required:** Voice synthesis uses the browser-native Web Speech API (`window.speechSynthesis`). No paid external TTS keys, unverified audio asset packs, or service account secrets exist in this repository.
- **Web Bluetooth Secure Context (`HTTPS` / `localhost`):** Chrome and Edge require TLS (`https://`) to expose `navigator.bluetooth`. Device pairing is strictly user-initiated via **Connect Glove** (`requestDevice` with explicit name and service UUID filters).
- **Local-Only Persistence:** User preferences (`voxera-settings`, `signspeak-theme`), saved custom phrases & favourites (`voxera-personal-phrases`), and phrase history (`voxera-history`) stay inside the local browser's `localStorage`.

## Supported Versions

Only the latest code on the `main` branch (`v1.0.0` baseline) receives fixes and documentation updates.

## Reporting a Vulnerability

If you discover a security or privacy issue in the Voxera web application, configuration, or dependencies:

1. **Do not** disclose sensitive exploit details or credentials in a public GitHub Issue.
2. Open a private security report via GitHub Security Advisories (if enabled on the repository) or contact the project maintainer directly via their GitHub profile (`Ishan-Somkuwar12`).
3. Include affected files or URLs, reproduction steps, and potential impact so the issue can be assessed and patched promptly.
