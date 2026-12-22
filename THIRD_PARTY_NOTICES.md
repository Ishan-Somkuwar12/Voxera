# Third-Party Notices & Attributions

The Voxera source repository is licensed under the [MIT License](./LICENSE). This project incorporates and links to open-source third-party software, UI primitives, typography, and documentation frameworks under their respective licenses below.

A runtime summary is also published with built web assets at `/THIRD_PARTY_NOTICES.txt`.

---

## 1. Runtime & Bundled Frontend Libraries (`website/`)

| Package | Version | License | Role |
|---|---:|---|---|
| `react` | 19.3.1 | MIT | UI component runtime |
| `react-dom` | 19.3.1 | MIT | DOM renderer |
| `@radix-ui/react-slider` | 1.6.1 | MIT | Accessible range slider primitive |
| `@radix-ui/react-slot` | 1.5.0 | MIT | Composable slot utility |
| `@radix-ui/react-switch` | 1.4.1 | MIT | Accessible toggle switch primitive |
| `@radix-ui/react-tabs` | 1.2.1 | MIT | Accessible tabs primitive |
| `@radix-ui/react-tooltip` | 1.4.1 | MIT | Accessible tooltip primitive |
| `class-variance-authority` | 0.7.1 | Apache-2.0 | Variant class builder |
| `clsx` | 2.1.1 | MIT | Conditional class concatenation |
| `tailwind-merge` | 3.7.1 | MIT | Tailwind class conflict resolution |
| `lucide-react` | 1.77.0 | ISC | Vector UI iconography |
| `firebase` (declared; inactive stub, tree-shaken out of `dist/`) | 13.4.0 | Apache-2.0 | Optional inactive cloud stub |

UI primitive styling wrappers inside `website/src/components/ui/` and `website/src/lib/utils.ts` follow conventions popularized by shadcn/ui (MIT License) over Radix UI primitives.

---

## 2. Build, Linting & Development Tooling (`website/devDependencies`)

| Package / Ecosystem | Key Version | License | Notes |
|---|---:|---|---|
| `vite` / `@vitejs/plugin-react` | 8.3.8 / 6.3.0 | MIT | Module bundler and dev server |
| `typescript` (`@typescript/typescript-win32-x64`) | 7.0.2 | Apache-2.0 | Retains upstream `NOTICE.txt` |
| `oxlint` | 1.94.0 | MIT | Static linter |
| `tailwindcss` / `postcss` / `autoprefixer` | 3.4.19 / 8.5.33 / 10.7.0 | MIT | Utility CSS compilation |
| `lightningcss` (transitive under Tailwind/Vite tooling) | 1.33.0 | MPL-2.0 | Build-time CSS parser |
| `caniuse-lite` (transitive under `autoprefixer`) | 1.0.30001826 | CC-BY-4.0 | Build-time browser feature table |

Complete upstream `LICENSE` and `NOTICE` texts for all installed npm packages reside in their respective directories when installed via `pnpm install --frozen-lockfile`.

---

## 3. Fonts, Community Standards & Assets

- **Google Fonts (`Inter` and `Manrope`)**: Loaded at runtime from `fonts.googleapis.com` in `website/index.html` and subject to the SIL Open Font License (OFL-1.1). Not redistributed directly inside this repository.
- **Contributor Covenant Code of Conduct (`CODE_OF_CONDUCT.md`)**: Adapted from Contributor Covenant version 2.1 (Creative Commons Attribution 4.0 International — CC BY 4.0).
- **Audio Assets**: Unverified pre-recorded `.mp3` clips were removed; browser speech synthesis relies exclusively on the native client Web Speech API (`window.speechSynthesis`).
- **Favicon (`website/public/favicon.svg`)**: Original Voxera vector hand-and-wave mark matching `VoxeraMark` in `Header.tsx`.
