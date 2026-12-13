# Sensor Calibration & Gesture Recognition

This document details both the **original prototype ADC reference table** and the **client-side snap-to-value calibration pipeline** implemented in [`website/src/services/ble.ts`](../website/src/services/ble.ts).

---

## 1. Original Prototype Calibration Table

Early ESP32 hardware calibration measured raw 12-bit ADC values (`0–4095`) on GPIO `32–36` using a matching tolerance window of **`±100` ADC counts** per finger:

| Gesture ID | Posture | Thumb | Index | Middle | Ring | Little |
|---:|---|---:|---:|---:|---:|---:|
| `0` | All straight (Neutral) | `768` | `880` | `927` | `510` | `832` |
| `1` | Thumb bent | `165` | `880` | `931` | `493` | `832` |
| `2` | Index bent | `644` | `380` | `924` | `489` | `830` |
| `3` | Middle bent | `690` | `897` | `417` | `480` | `840` |
| `4` | Ring bent | `719` | `895` | `925` | `209` | `819` |
| `5` | Little bent | `733` | `900` | `920` | `465` | `235` |

> **Calibration Portability Disclosure:** Raw flex-sensor baselines shift noticeably with resistor tolerances, power-rail voltage, sensor wear, hand geometry, and glove tension. During exhibition integration, resting ADC readings shifted relative to this original table (`F:3583723D923A327` = `[856, 882, 985, 570, 807]` and later `[620, 620, 870, 270, 660]`), which caused tight `±100` multi-channel matching to stall in neutral/unknown states until exhibition snap-to-value thresholds were calibrated.

---

## 2. Final Exhibition Snap-to-Value Configuration (`SNAP_GESTURE_CONFIG`)

All calibration constants live in a single exported object [`SNAP_GESTURE_CONFIG`](../website/src/services/ble.ts) so future adjustments only require editing one block:

| Parameter | Thumb | Index | Middle | Ring | Little |
|---|---:|---:|---:|---:|---:|
| `bentBelow` (`<` bent, `>=` straight) | `500` | `500` | `320` | `50` | `50` |
| `straightVal` | `620` | `620` | `870` | `270` | `660` |
| `bentVal` | `450` | `280` | `340` | `14` | `30` |

- **Tolerance:** `±100` (`SNAP_GESTURE_CONFIG.tolerance = 100`)
- **Stability Window:** `3` consecutive identical frames (`SNAP_GESTURE_CONFIG.stabilityCount = 3`)

### Target Lookup Table

| Code | Output Phrase | Kind | Target Snapped Vector `[T, I, M, R, L]` |
|---|---|---|---|
| `G:0` | `ALL FINGERS STRAIGHT` | `neutral` | `[620, 620, 870, 270, 660]` |
| `G:1` | `CALL THE POLICE` | `gesture` | `[450, 620, 870, 270, 660]` |
| `G:2` | `NEED HELP` | `gesture` | `[620, 280, 870, 270, 660]` |
| `G:3` | `I AM MUTE` | `gesture` | `[620, 620, 340, 270, 660]` |
| `G:4` | `NEED WATER` | `gesture` | `[620, 620, 870, 14, 660]` |
| `G:5` | `THANK YOU` | `gesture` | `[620, 620, 870, 270, 30]` |

---

## 3. Recognition & Anti-Repeat Algorithm

For every validated `F:` telemetry packet:

1. **Decode Raw 12-bit Values:** Extract 5 integer readings (`[T, I, M, R, L]`) displayed continuously as raw ADC.
2. **Bend Normalization (`rawAdcToBendPercent`):**
   $$\text{bend\%} = \text{round}\!\left(\text{clamp}_{0..1}\!\left(\frac{\text{straightVal}_i - \text{raw}_i}{\text{straightVal}_i - \text{bentVal}_i}\right) \times 100\right)$$
3. **Threshold Snap (`snapRawFlexArray`):** Each reading `< bentBelow[i]` snaps to `bentVal[i]`; readings `>= bentBelow[i]` snap to `straightVal[i]`. Both raw and snapped arrays remain visible separately in **Diagnostics**.
4. **Unique Table Match (`matchSnappedFlexArray`):** Checks every finger against `entry.values` within `±100`.
   - Exactly **1** row matches → candidate becomes `G:0..G:5`.
   - **0** rows or **≥ 2** ambiguous rows match → candidate becomes `G:X` (`Unknown gesture`).
5. **Consecutive Stability & Neutral Gate (`stepSnapGestureTracker`):**
   - Ignores transitional noise (`< 3` consecutive identical candidates).
   - Requires stable `G:0` (`ALL FINGERS STRAIGHT`) to arm `neutralSeen = true` initially and between every spoken gesture.
   - Emits actionable recognition (`G:1`–`G:5`) **once** per gesture cycle, preventing held-finger speech loops while enabling intentional repeats after returning to straight posture.
   - Keeps `G:X` silent and leaves neutral locked.

---

## 4. Recalibrating for New Hardware or Users

When building a new glove or re-fitting sensors:
1. Connect in **Diagnostics Mode** and record each finger's resting (`straight`) and fully flexed (`bent`) `Last Raw ADC` values.
2. Compute a midpoint `bentBelow[i]` comfortably between resting jitter and active flex for each channel.
3. Update `SNAP_GESTURE_CONFIG` inside `website/src/services/ble.ts` and re-run `pnpm test` (`website/tests/ble.test.mjs`) before building.
