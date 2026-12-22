# Voxera Development Roadmap

This roadmap separates **verified V1 software functionality** from **future hardware, ML, and multi-gesture milestones**. Theoretical capacity is not claimed as validated real-world accuracy.

---

## V1 — Exhibition Prototype (`v1.0.0`, Current Baseline)

**Software Verified in Repository:**
- [x] Five-finger flex telemetry pipeline (`GPIO 32–36` ADC mapping, hexadecimal `F:%03X%03X%03X%03X%03X` parser, clamped `0–100%` visualization)
- [x] Direct ESP32 Web Bluetooth client (`Voxera-Glove`, `a7d40001-...` / `a7d40002-...`, Read/Notify, disconnect/reconnect lifecycle)
- [x] Configurable snap-to-value calibration (`SNAP_GESTURE_CONFIG`), 3-packet stability filtering, neutral (`G:0`) interlock, and 6 exhibition poses (`G:0`–`G:5`, `G:5 = THANK YOU`) + unknown (`G:X`) isolation
- [x] Accessible SignSpeak communication & diagnostics dashboard (light/dark themes, keyboard & screen-reader live regions, Phrase Builder, Quick Phrases, Simulated Demo Mode)
- [x] Browser-native Web Speech output (`window.speechSynthesis` local voice scoring, watchdog fallback, and autoplay unlock workflow)
- [x] Firebase Hosting static deployment (`https://voxera-494d7.web.app`) and automated CI/unit tests (`oxlint`, `tsc -b`, `node:test`, `vite build`)

**Hardware & Archival Gaps in V1:**
- [ ] Physical glove and flashed Arduino `.ino` sketch (`Firmware/` is absent after hardware submission to the college)
- [ ] Physical end-to-end validation of the post-exhibition snap thresholds on hardware (post-exhibition testing is blocked without hardware access)

---

## V2 — Reliability & Personalization (Next Software / Rebuild Milestone)

- [ ] **Open-Source Firmware Recovery / Reference Sketch:** Create and test a clean reproducible `Firmware/voxera_glove/voxera_glove.ino` matching `Docs/BLE_PROTOCOL.md` once ESP32 hardware is available.
- [ ] **Guided In-App Calibration Wizard:** Record user-specific straight/bent baselines in browser storage rather than hardcoding static `SNAP_GESTURE_CONFIG` thresholds.
- [ ] **Custom Gesture-to-Phrase Profiles:** Allow users/caregivers to bind calibrated poses (`G:1..G:N`) to personalized phrases cleanly.
- [ ] **Resilient Auto-Reconnect & Battery Telemetry:** Add optional BLE Battery Service (`0x180F`) notifications and smoother reconnect UX across tab focus changes.
- [ ] **Hardware Ergonomics:** Strain-relieved flex sensor sleeves, washable textile mounting, and compact enclosure PCB for standalone DFPlayer Mini battery operation.

---

## V3 — Data Collection & Machine Learning Integration

Raw thresholding isolates single-finger poses cleanly (`G:1`–`G:5`), but multi-finger combinations suffer threshold overlap. V3 plans a reproducible ML workflow:

1. **Telemetry Logger & Dataset Exporter:** Add optional CSV/JSON recording mode in Diagnostics to export timestamped labeled `F:` frames over BLE.
2. **Multi-Subject Labeled Dataset:** Collect repetitive flex samples across multiple users, grip forces, and drift conditions to evaluate real inter-subject variance.
3. **Exploratory Data Analysis (EDA):** Inspect distribution overlap, baseline normalization ratios (`(raw - straight) / (bent - straight)`), and temporal stability across transitions.
4. **Baseline Classical ML Experiments:** Train and cross-validate lightweight classifiers (**Random Forest**, **Linear / RBF SVM**, **k-NN**) offline before making any accuracy claims.
5. **Runtime Inference Options:** Compare browser inference (lightweight JS/ONNX weights on normalized features) vs embedded inference feasibility (**TensorFlow Lite Micro** / exported C decision trees on ESP32).

> Note: No ML models, datasets, or accuracy benchmarks exist in V1; V3 items represent planned engineering milestones only.

---

## V4 — Advanced Assistive Communication

- [ ] **Dynamic / Sequential Gestures:** Sliding time-window recognition for continuous signs rather than static single-posture holds.
- [ ] **Additional Sensors:** Re-evaluate adding a 6-axis IMU (motion/palm orientation) and contact sensors to disambiguate gestures that share similar finger curl profiles (such as the remaining `Experimental` & `Planned` items in `GestureLibrary`).
- [ ] **Expanded Validated Vocabulary:** Promote experimental/planned single-glove entries only after empirical confusion-matrix validation across subjects.
- [ ] **Multilingual Text & Neural Audio Support:** True localized phrase translation paired with region-appropriate TTS synthesis.
- [ ] **Mobile Companion App & Controlled User Trials:** Native/PWA mobile support and structured usability evaluations with assistive-communication stakeholders.
