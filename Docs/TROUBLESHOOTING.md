# Troubleshooting Guide

Common setup, hardware integration, browser compatibility, and deployment issues and how to diagnose or resolve them.

---

## 1. ESP32 Does Not Appear in Bluetooth Picker (`Voxera-Glove`)
- **Cause:** The browser filters specifically for device name `"Voxera-Glove"` advertising service `a7d40001-9f0b-4c89-b3af-6b12b5e20401`.
- **Checks:**
  - Verify ESP32 firmware initialized `BLEDevice::init("Voxera-Glove")` and added service UUID `a7d40001-9f0b-4c89-b3af-6b12b5e20401` to advertising data.
  - Power-cycle the ESP32 and ensure no other phone or laptop already holds an active BLE GATT connection to the board (ESP32 single peripheral connection drops advertising while connected).
  - Confirm Bluetooth radio is enabled in OS settings and running inside **Chrome** or **Microsoft Edge** (not Firefox or Safari).

## 2. BLE Connects Then Stops Receiving Gestures or Telemetry
- **Cause:** Missing CCCD descriptor (`BLE2902`) on ESP32 characteristic `a7d40002-9f0b-4c89-b3af-6b12b5e20401`, causing `readValue()` to return one initial packet while notifications never fire.
- **Checks:**
  - Open **Diagnostics Mode → ESP32 BLE Protocol** and watch **Notify Packets**.
  - Click **Read Characteristic** in **BLE Packet Log**; if clicking Read works while Notify Packets stays `0`, add `new BLE2902()` on the ESP32 firmware characteristic.
  - Check for red rows in **BLE Packet Log**: malformed `F:` strings (wrong length `!= 15` hex chars or spaces inside hex) trigger `bleProtocolError`.

## 3. Incorrect or Stuck Sensor Readings
- **Cause:** ADC pin mismatch, floating analog divider input, or hardware threshold drift.
- **Checks:**
  - Confirm flex sensors connect to ADC1 GPIO pins **`32, 33, 34, 35, 36`** in `[Thumb, Index, Middle, Ring, Little]` order.
  - Watch **Last Raw ADC** alongside **Snapped ADC** in Diagnostics while flexing one finger at a time.
  - Adjust `SNAP_GESTURE_CONFIG.bentBelow`, `straightVal`, `bentVal`, or `tolerance` in [`website/src/services/ble.ts`](../website/src/services/ble.ts) if a channel stays permanently above or below its snap cutoff (`< bentBelow`).

## 4. Gestures Do Not Trigger (`ALL FINGERS STRAIGHT` or Suppressed)
- **Expected Safety Behavior:** The snap-to-value recognizer requires **3 consecutive identical frames** (`stabilityCount = 3`) AND requires **neutral `G:0` (`ALL FINGERS STRAIGHT`)** first before triggering any new phrase (`G:1`–`G:5`).
- **Checks:**
  - Open your palm flat briefly (~3 packets) so Diagnostics shows `G:0 -> ALL FINGERS STRAIGHT` before bending the target finger.
  - Check **BLE Packet Log** for `(1/3)`, `(2/3)`, `(awaiting neutral G:0)`, or `Unknown gesture (3/3)`.
  - If two fingers bend simultaneously, zero rows in `SNAP_GESTURE_CONFIG.gestures` match and the recognizer outputs `G:X Unknown gesture` without triggering speech.

## 5. Voice Output Is Silent or Shows Synthesis Errors
- **Browser Autoplay Block:** Browsers block speech on background BLE events before user interaction. Click **Enable Voice Audio** at the top or press any button/Demo key once.
- **Missing OS TTS Voices (`synthesis-failed`):**
  - Keep **Voice Output Engine** set to **`Hybrid: Built-in Voice + Web Speech`** (default). It uses pre-rendered `.mp3` assets in `website/public/audio/` for all standard phrases cleanly even when OS SAPI voices fail.
  - Check **Speech Volume** slider in **Settings** (`> 0%`) and **Auto-speak** switch (`On`).
  - Inspect **Diagnostics → Speech Engine Status** & **Speech Synthesis Log** for OS voice count, lock status, and exact error events.

## 6. COM Port Occupied & USB Serial Notes
- Because serial monitors (e.g., Arduino IDE Serial Monitor or PlatformIO monitor) hold an exclusive OS lock on the USB-to-UART `COM` port, close IDE Serial Monitor whenever flashing firmware or reading ESP32 serial logs externally.
- **Website Note:** Direct browser **USB Web Serial** streaming is **not implemented** in this codebase (`Voxera` web UI uses direct Web Bluetooth BLE only).

## 7. Browser Compatibility Issues
- **Web Bluetooth Unavailable (`!navigator.bluetooth` or HTTP non-localhost):**
  - Chrome/Edge desktop and Android Chrome over `https://voxera-494d7.web.app/` or `http://localhost:5173/` support Web Bluetooth.
  - Firefox, Apple Safari, and iOS browsers block Web Bluetooth (`navigator.bluetooth` undefined). Voxera automatically surfaces a non-blocking banner while preserving **Quick Phrases**, **Phrase Builder**, **Demo Mode**, and voice playback.

## 8. Firebase Hosting Deployment Issues
- Run commands from `C:\Voxera\website` (where `firebase.json` and `.firebaserc` live).
- Always run `pnpm build` first so `dist/` is fresh; stale caches or missing `.mp3` assets usually stem from skipped builds or unauthenticated sessions (`firebase.cmd login --reauth`).

## 9. Windows PowerShell Execution Policy Errors (`pnpm.ps1` / `firebase.ps1`)
- If Windows blocks `.ps1` wrappers (`cannot be loaded because running scripts is disabled on this system`), run:
  ```powershell
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  ```
  or invoke `firebase.cmd` explicitly instead of `firebase`.
