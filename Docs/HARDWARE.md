# Voxera Hardware Documentation

This document records the verified hardware architecture of the V1 Voxera smart glove exhibition prototype.

> **Physical Hardware Status:** The assembled Voxera smart glove was submitted to our college upon completing the exhibition. Neither the physical electronics nor the flashed Arduino `.ino` sketch is currently available in this workspace. Unknown resistor values, battery capacities, and undocumented auxiliary pin assignments are intentionally omitted rather than guessed.

---

## Verified Component List (Bill of Materials Baseline)

| Component | Role in Prototype | Status / Notes |
|---|---|---|
| **ESP32 WROOM-32 DevKit V1** | Main microcontroller, 12-bit ADC sampling & BLE GATT peripheral (`Voxera-Glove`) | Confirmed MCU platform (`DOIT ESP32 DEVKIT V1`) |
| **5 × Flex Sensors** | Variable-resistance bend sensors mounted along Thumb, Index, Middle, Ring, Little | Only active sensing modality in final prototype |
| **Pull-down / Pull-up Resistors & Perfboard/Harness** | Voltage-divider conditioning into ESP32 ADC1 pins | Exact resistor values vary by flex sensor batch (not recorded in workspace) |
| **DFPlayer Mini** | Standalone MP3 audio playback module for onboard hardware speech | Hardware module in glove build; web audio plays via SignSpeak browser UI |
| **Audio Amplifier / Booster** | Drives loudspeaker output from audio signal | Included in physical prototype BOM |
| **Speaker** | Acoustic output transducer mounted on prototype | Included in physical prototype BOM |
| **Battery & Charging Module** | Portable power supply and USB charging protection for glove | Included in physical prototype BOM |

### Removed Sensors (Scope Change Record)
- **MPU6050 (IMU / Accelerometer + Gyroscope):** Evaluated during initial planning and **removed** from the final prototype. All orientation telemetry and UI placeholders were deleted so the software strictly targets **5 flex sensors**.

---

## Confirmed Flex Sensor Pin Mapping (ESP32 ADC1)

| Index | Finger | Website Field | Confirmed ESP32 GPIO | Payload Position (`F:`) |
|---:|---|---|---:|---|
| 0 | **Thumb** | `thumb` | **GPIO `32`** | Characters `0..2` (`%03X`) |
| 1 | **Index** | `index` | **GPIO `33`** | Characters `3..5` (`%03X`) |
| 2 | **Middle** | `middle` | **GPIO `34`** | Characters `6..8` (`%03X`) |
| 3 | **Ring** | `ring` | **GPIO `35`** | Characters `9..11` (`%03X`) |
| 4 | **Little** | `pinky` | **GPIO `36`** (VP) | Characters `12..14` (`%03X`) |

### Why ADC1 Pins (`32–36`) Were Used
On the ESP32 WROOM-32, **ADC2 pins conflict with Wi-Fi / RF peripherals** under several Arduino Core configurations and GPIO `34`–`39` are input-only ADC1 channels well suited for analog voltage dividers. Pins `32–36` all reside on **ADC1**, enabling reliable 12-bit (`0–4095`) analog sampling alongside BLE radio operation.

```text
  Flex Sensor + Divider Resistor (x5)
        │
        ├── Thumb  ──▶ GPIO 32 (ADC1_CH4)
        ├── Index  ──▶ GPIO 33 (ADC1_CH5)
        ├── Middle ──▶ GPIO 34 (ADC1_CH6, input-only) ──▶ ESP32 WROOM-32 ──▶ BLE GATT Notify
        ├── Ring   ──▶ GPIO 35 (ADC1_CH7, input-only)       (Voxera-Glove)      to SignSpeak Web App
        └── Little ──▶ GPIO 36 (ADC1_CH0, input-only)
```

> **Note on Auxiliary Wiring:** Exact GPIO pins used for DFPlayer Mini UART (`TX`/`RX`), booster power enable, and battery pack specifications were wired directly on the submitted physical assembly and are not recorded in source control. If a contributor rebuilds the prototype, document your exact schematic pins in `Docs/` and commit your `.ino` under `Firmware/voxera_glove/voxera_glove.ino`.

---

## Hardware Photographs & Media

- Real hardware photographs and exhibition videos are **not yet present** inside this repository (`C:\Voxera`).
- Screenshots of the live SignSpeak web interface are archived under [`Docs/assets/`](./assets/).
- Hardware assembly photos can be added to [`Docs/assets/`](./assets/) once supplied by the team.
