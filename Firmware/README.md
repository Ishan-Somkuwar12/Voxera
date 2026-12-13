# Voxera ESP32 Firmware (`Firmware/`)

## Firmware Source Availability Notice

This directory is reserved for the Arduino IDE sketch flashed onto the Voxera **ESP32 WROOM-32 DevKit V1** smart glove (`voxera_glove/voxera_glove.ino`).

**Current Status:**
The assembled physical smart glove prototype was submitted to our college upon completion of the exhibition, and the final `.ino` sketch file was not archived in this workspace prior to hardware submission. **No firmware source file has been fabricated or guessed to fill this gap.**

If a contributor or team member recovers the original Arduino `.ino` sketch or implements a clean open-source re-creation calibrated to new sensors, it should live at:

```text
Firmware/
└── voxera_glove/
    └── voxera_glove.ino
```

---

## Verified Hardware & Protocol Interface Expected by `website/`

Any ESP32 WROOM-32 firmware built for the existing **Voxera SignSpeak** web dashboard (`website/src/services/ble.ts`) must satisfy these confirmed parameters:

### Confirmed Hardware Allocation
- **MCU:** ESP32 WROOM-32 (DOIT ESP32 DEVKIT V1)
- **Flex Sensors (5 channels, ADC1):** GPIO **`32`**, **`33`**, **`34`**, **`35`**, **`36`** in order `[Thumb, Index, Middle, Ring, Little]`
- **Audio Hardware (standalone hardware path):** DFPlayer Mini, audio booster/amplifier, speaker
- **Power:** Charging module + battery
- **IMU / MPU6050:** Not used in the exhibition prototype

### Required BLE GATT Specification
- **Advertised Device Name:** `Voxera-Glove`
- **Service UUID:** `a7d40001-9f0b-4c89-b3af-6b12b5e20401`
- **Characteristic UUID:** `a7d40002-9f0b-4c89-b3af-6b12b5e20401` (`Read` + `Notify`, `BLE2902` CCCD enabled for continuous notifications)
- **Encoding:** UTF-8 text lines

### Supported Outgoing Payloads
- **`TEST:HELLO`** — Handshake check displayed in the website as a non-gesture `BLE Connection Test`
- **`F:%03X%03X%03X%03X%03X`** — Continuous 15-hex-char raw 12-bit ADC frame (`Thumb, Index, Middle, Ring, Little`), decoded client-side by `decodeHexFlexTelemetry()` and processed through `SNAP_GESTURE_CONFIG` + 3-packet stability + neutral gating in [`website/src/services/ble.ts`](../website/src/services/ble.ts)
- **`G:0`–`G:5` and `G:X`** — Direct gesture command IDs (`0`: `ALL FINGERS STRAIGHT`, `1`: `CALL THE POLICE`, `2`: `NEED HELP`, `3`: `I AM MUTE`, `4`: `NEED WATER`, `5`: `THANK YOU`, `X`: `Unknown gesture`)

See [`../Docs/HARDWARE.md`](../Docs/HARDWARE.md), [`../Docs/BLE_PROTOCOL.md`](../Docs/BLE_PROTOCOL.md), and [`../Docs/CALIBRATION.md`](../Docs/CALIBRATION.md) for complete reference tables.
