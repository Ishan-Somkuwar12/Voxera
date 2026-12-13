# Voxera — ESP32 BLE Communication Protocol

This specification documents the communication contract implemented and verified in [`website/src/services/ble.ts`](../website/src/services/ble.ts) and [`website/src/hooks/useGestureData.ts`](../website/src/hooks/useGestureData.ts).

---

## Transport Overview

- **Protocol:** Direct ESP32-to-browser **Web Bluetooth Low Energy (GATT)**.
- **Sensors:** 5 flex sensors (`[Thumb, Index, Middle, Ring, Little]`). No IMU / MPU6050.
- **Initiation:** Strictly user-initiated via **Connect Glove** (`navigator.bluetooth.requestDevice`). The web app never attempts silent background scanning on load.
- **USB Serial Status:** Direct Web Serial (`COM` port) is **not implemented** in this codebase.

---

## Verified GATT Identifiers

| Parameter | Exact Value | Source Symbol (`ble.ts`) |
|---|---|---|
| Advertised Device Name | `Voxera-Glove` | `BLE_DEVICE_NAME` |
| Primary Service UUID | `a7d40001-9f0b-4c89-b3af-6b12b5e20401` | `BLE_SERVICE_UUID` |
| Characteristic UUID | `a7d40002-9f0b-4c89-b3af-6b12b5e20401` | `BLE_CHARACTERISTIC_UUID` |
| Properties | `Read`, `Notify` (requires `BLE2902` CCCD on ESP32) | `startNotifications()` + `readValue()` |
| Encoding | `UTF-8` (`TextDecoder('utf-8')`) | `decodeBleUtf8()` |
| Line Framing | `\r` / `\n` delimited lines, trailing `\0` & whitespace stripped | `onCharacteristicValueChanged()` |

> Browser pairing filters by `{ name: "Voxera-Glove", services: [BLE_SERVICE_UUID] }` with `optionalServices: [BLE_SERVICE_UUID]`.

---

## Supported Packet Formats (`parseBlePacket`)

### 1. Connection Test (`TEST:HELLO` / `TEST:*`)
- **`TEST:HELLO`** renders **`Hello`** in the translation card with a **`BLE Connection Test`** badge (`source: 'ble-test'`) and announces via speech engine.
- Other `TEST:<label>` packets behave identically. Connection test messages are logged cleanly in history without polluting the Phrase Builder word sequence or faking physical gesture recognition.

### 2. Hexadecimal 5-Finger Telemetry (`F:%03X%03X%03X%03X%03X`)
- Strict format: `F:` followed by **15 uppercase or lowercase hexadecimal characters** (`/^F:([0-9A-Fa-f]{15})$/`).
- Decoded into **5 raw 12-bit unsigned ADC values** (`0`–`4095`) in order `[Thumb, Index, Middle, Ring, Little]`.
- Real hardware payloads confirmed during exhibition integration:
  - `F:3583723D923A327` → Raw ADC `[856, 882, 985, 570, 807]`
  - `F:26C26C36610E294` → Raw ADC `[620, 620, 870, 270, 660]` (`G:0 ALL FINGERS STRAIGHT`)
- Every valid `F:` frame updates:
  - `rawFlexAdc` (shown on 5-finger Diagnostics bars and `Last Raw ADC`)
  - `snappedFlexAdc` (snapped via `SNAP_GESTURE_CONFIG`, displayed separately as `Snapped ADC` / `Snapped (T/I/M/R/L)`)
  - `fingerSensors` (clamped `0–100%` bend percentage)
  - Stability tracker state (`stepSnapGestureTracker`) driving gesture transitions after **3 consecutive identical matches** and requiring neutral (`G:0`) before the next `G:1`–`G:5` trigger.

### 3. Direct Firmware Gesture Commands (`G:0`–`G:5`, `G:X`)
Case-insensitive (`g:1` normalizes to `G:1`):

| Packet | Output Phrase | Kind | Behavior |
|---|---|---|---|
| `G:0` | `ALL FINGERS STRAIGHT` | `neutral` | Displays neutral posture, suppresses auto-speech/history/phrase builder, and unlocks duplicate lock (`lastRecognizedGestureCode = null` + `neutralSeen = true`). |
| `G:1` | `CALL THE POLICE` | `gesture` | Updates translation output, appends to Phrase Builder & History, triggers voice output if Auto-speak is enabled. Suppressed until returning to `G:0` when held. |
| `G:2` | `NEED HELP` | `gesture` | Same as `G:1`. |
| `G:3` | `I AM MUTE` | `gesture` | Same as `G:1`. |
| `G:4` | `NEED WATER` | `gesture` | Same as `G:1`. |
| `G:5` | `THANK YOU` | `gesture` | Same as `G:1`. |
| `G:X` | `Unknown gesture` | `unknown` | Displays unrecognized state without auto-speech, does **not** reset neutral lock, and is ignored if an active `F:` telemetry stream (`< 3s`) is driving snap recognition. |

### 4. Malformed Payloads
Empty strings, invalid hex lengths (`F:123`), non-hex characters, unsupported `G:` codes (`G:9`), or unrecognized text are categorized as `'malformed'`, logged in red inside **Diagnostics → BLE Packet Log**, and surfaced via `bleProtocolError` without crashing the UI or clearing existing telemetry.

---

## Connection Lifecycle & Error Recovery

```mermaid
stateDiagram-v2
    [*] --> disconnected
    disconnected --> connecting: Connect Glove / Reconnect Glove
    connecting --> disconnected: User canceled browser picker
    connecting --> error: Missing UUID / SecurityError / NotSupportedError
    connecting --> connected: GATT + StartNotifications OK
    connected --> disconnected: Manual Disconnect Glove
    connected --> disconnected: Unexpected gattserverdisconnected (canReconnect=true)
    error --> connecting: Retry Connect / Reconnect
```

- **Browser Requirements:** Secure context (`https://` or `http://localhost`) with Web Bluetooth support (Desktop Chrome, Microsoft Edge, Android Chrome). Unsupported browsers (Safari, Firefox, iOS WebKit) receive non-blocking warnings while leaving **Demo Mode** and **Quick Phrases** usable.
