import type { BleGestureKind, ConnectionState, FingerSensors } from '../types';

/**
 * Exact BLE protocol identifiers matching the Voxera ESP32 WROOM-32 Arduino firmware.
 */
export const BLE_DEVICE_NAME = 'Voxera-Glove';
export const BLE_SERVICE_UUID = 'a7d40001-9f0b-4c89-b3af-6b12b5e20401';
export const BLE_CHARACTERISTIC_UUID = 'a7d40002-9f0b-4c89-b3af-6b12b5e20401';
export const BLE_TEST_HELLO_PAYLOAD = 'TEST:HELLO';

export type FingerTuple = [number, number, number, number, number];

export interface SnapGestureEntry {
  id: number;
  code: string;
  label: string;
  kind: Exclude<BleGestureKind, 'unknown'>;
  values: FingerTuple;
}

/**
 * Single configurable snap-to-value config for BLE flex processing:
 * thresholds (`bentBelow`), snap targets (`straightVal`/`bentVal`), tolerance,
 * consecutive stability count, and the gesture table.
 * Sensor order: Thumb, Index, Middle, Ring, Little.
 */
export const SNAP_GESTURE_CONFIG = {
  sensorOrder: ['Thumb', 'Index', 'Middle', 'Ring', 'Little'] as const,
  bentBelow: [500, 500, 320, 50, 50] as FingerTuple,
  straightVal: [620, 620, 870, 270, 660] as FingerTuple,
  bentVal: [450, 280, 340, 14, 30] as FingerTuple,
  tolerance: 100,
  stabilityCount: 3,
  gestures: [
    {
      id: 0,
      code: 'G:0',
      label: 'ALL FINGERS STRAIGHT',
      kind: 'neutral',
      values: [620, 620, 870, 270, 660],
    },
    {
      id: 1,
      code: 'G:1',
      label: 'CALL THE POLICE',
      kind: 'gesture',
      values: [450, 620, 870, 270, 660],
    },
    {
      id: 2,
      code: 'G:2',
      label: 'NEED HELP',
      kind: 'gesture',
      values: [620, 280, 870, 270, 660],
    },
    {
      id: 3,
      code: 'G:3',
      label: 'I AM MUTE',
      kind: 'gesture',
      values: [620, 620, 340, 270, 660],
    },
    {
      id: 4,
      code: 'G:4',
      label: 'NEED WATER',
      kind: 'gesture',
      values: [620, 620, 870, 14, 660],
    },
    {
      id: 5,
      code: 'G:5',
      label: 'THANK YOU',
      kind: 'gesture',
      values: [620, 620, 870, 270, 30],
    },
  ] as readonly SnapGestureEntry[],
} as const;

export function tupleToFingerSensors(values: FingerTuple): FingerSensors {
  return {
    thumb: values[0],
    index: values[1],
    middle: values[2],
    ring: values[3],
    pinky: values[4],
  };
}

/**
 * Calibration references derived directly from `SNAP_GESTURE_CONFIG`.
 * Sensor order: Thumb, Index, Middle, Ring, Little (pinky field).
 */
export const FLEX_CALIBRATION = {
  tolerance: SNAP_GESTURE_CONFIG.tolerance,
  straight: tupleToFingerSensors(SNAP_GESTURE_CONFIG.straightVal),
  bent: tupleToFingerSensors(SNAP_GESTURE_CONFIG.bentVal),
} as const;

export const BLE_GESTURE_MAP: Record<
  string,
  { code: string; label: string; kind: BleGestureKind }
> = {
  ...Object.fromEntries(
    SNAP_GESTURE_CONFIG.gestures.map(entry => [
      entry.code,
      { code: entry.code, label: entry.label, kind: entry.kind },
    ])
  ),
  'G:X': { code: 'G:X', label: 'Unknown gesture', kind: 'unknown' },
};

export interface SnapGestureMatchResult {
  code: string;
  label: string;
  kind: BleGestureKind;
  matchCount: number;
}

/**
 * Snaps each raw finger ADC reading to its configured bent (`< threshold`) or straight (`>= threshold`) value.
 */
export function snapRawFlexArray(
  rawArray: FingerTuple,
  config: typeof SNAP_GESTURE_CONFIG = SNAP_GESTURE_CONFIG
): FingerTuple {
  return [
    rawArray[0] < config.bentBelow[0] ? config.bentVal[0] : config.straightVal[0],
    rawArray[1] < config.bentBelow[1] ? config.bentVal[1] : config.straightVal[1],
    rawArray[2] < config.bentBelow[2] ? config.bentVal[2] : config.straightVal[2],
    rawArray[3] < config.bentBelow[3] ? config.bentVal[3] : config.straightVal[3],
    rawArray[4] < config.bentBelow[4] ? config.bentVal[4] : config.straightVal[4],
  ];
}

/**
 * Matches snapped finger values against `SNAP_GESTURE_CONFIG.gestures` within tolerance.
 * Returns Unknown gesture (`G:X`) whenever zero or multiple table rows match.
 */
export function matchSnappedFlexArray(
  snappedArray: FingerTuple,
  config: typeof SNAP_GESTURE_CONFIG = SNAP_GESTURE_CONFIG
): SnapGestureMatchResult {
  const matches = config.gestures.filter(entry =>
    entry.values.every((target, index) => Math.abs(snappedArray[index] - target) <= config.tolerance)
  );

  if (matches.length !== 1) {
    return {
      code: 'G:X',
      label: 'Unknown gesture',
      kind: 'unknown',
      matchCount: matches.length,
    };
  }

  const matched = matches[0];
  return {
    code: matched.code,
    label: matched.label,
    kind: matched.kind,
    matchCount: 1,
  };
}

export interface SnapGestureTrackerState {
  candidateCode: string | null;
  consecutiveCount: number;
  stableCode: string | null;
  neutralSeen: boolean;
  lastTriggeredCode: string | null;
}

export type SnapGestureTransition =
  | { status: 'stabilizing'; code: string; label: string; count: number; required: number }
  | { status: 'neutral'; code: string; label: string; becameNeutral: boolean }
  | { status: 'unknown'; code: 'G:X'; label: 'Unknown gesture'; changed: boolean }
  | { status: 'recognized'; code: string; label: string }
  | {
      status: 'suppressed';
      code: string;
      label: string;
      reason: 'awaiting-neutral' | 'already-triggered';
    };

export function createSnapGestureTrackerState(): SnapGestureTrackerState {
  return {
    candidateCode: null,
    consecutiveCount: 0,
    stableCode: null,
    neutralSeen: false,
    lastTriggeredCode: null,
  };
}

/**
 * Enforces N-consecutive identical match stability and neutral (`G:0`) gating before triggering a gesture.
 */
export function stepSnapGestureTracker(
  state: SnapGestureTrackerState,
  candidate: Pick<SnapGestureMatchResult, 'code' | 'label' | 'kind'>,
  stabilityCount: number = SNAP_GESTURE_CONFIG.stabilityCount
): SnapGestureTransition {
  if (state.candidateCode === candidate.code) {
    state.consecutiveCount += 1;
  } else {
    state.candidateCode = candidate.code;
    state.consecutiveCount = 1;
  }

  if (state.consecutiveCount < stabilityCount) {
    return {
      status: 'stabilizing',
      code: candidate.code,
      label: candidate.label,
      count: state.consecutiveCount,
      required: stabilityCount,
    };
  }

  const prevStable = state.stableCode;
  state.stableCode = candidate.code;

  if (candidate.kind === 'neutral') {
    const becameNeutral = !state.neutralSeen || prevStable !== candidate.code;
    state.neutralSeen = true;
    state.lastTriggeredCode = null;
    return {
      status: 'neutral',
      code: candidate.code,
      label: candidate.label,
      becameNeutral,
    };
  }

  if (candidate.kind === 'unknown') {
    return {
      status: 'unknown',
      code: 'G:X',
      label: 'Unknown gesture',
      changed: prevStable !== 'G:X',
    };
  }

  if (!state.neutralSeen) {
    return {
      status: 'suppressed',
      code: candidate.code,
      label: candidate.label,
      reason: 'awaiting-neutral',
    };
  }

  if (state.lastTriggeredCode === candidate.code) {
    return {
      status: 'suppressed',
      code: candidate.code,
      label: candidate.label,
      reason: 'already-triggered',
    };
  }

  state.neutralSeen = false;
  state.lastTriggeredCode = candidate.code;
  return {
    status: 'recognized',
    code: candidate.code,
    label: candidate.label,
  };
}

const FLEX_HEX_PATTERN = /^F:([0-9A-Fa-f]{15})$/;

export type ParsedBlePacket =
  | {
      type: 'flex-telemetry';
      rawPayload: string;
      raw: FingerSensors;
      snapped: FingerSensors;
      bendPercent: FingerSensors;
      rawArray: FingerTuple;
      snappedArray: FingerTuple;
      candidate: SnapGestureMatchResult;
    }
  | {
      type: 'gesture';
      rawPayload: string;
      code: string;
      label: string;
      gestureKind: BleGestureKind;
    }
  | {
      type: 'ble-test';
      rawPayload: string;
      label: string;
    }
  | {
      type: 'malformed';
      rawPayload: string;
      reason: string;
    };

/**
 * Converts a 12-bit ADC sensor reading into clamped bend percentage (0% = straight, 100% = bent).
 */
export function rawAdcToBendPercent(raw: number, straight: number, bent: number): number {
  if (straight === bent) return 0;
  const ratio = (straight - raw) / (straight - bent);
  return Math.round(Math.max(0, Math.min(1, ratio)) * 100);
}

/**
 * Strictly decodes an `F:%03X%03X%03X%03X%03X` payload (15 hex chars = 5 x 12-bit ADC readings),
 * applies threshold-based snap-to-value mapping, and returns the single-frame gesture candidate.
 */
export function decodeHexFlexTelemetry(payload: string): {
  raw: FingerSensors;
  snapped: FingerSensors;
  bendPercent: FingerSensors;
  rawArray: FingerTuple;
  snappedArray: FingerTuple;
  candidate: SnapGestureMatchResult;
} | null {
  const match = FLEX_HEX_PATTERN.exec(payload.trim());
  if (!match) return null;

  const hexBody = match[1];
  const values: number[] = [];
  for (let i = 0; i < 15; i += 3) {
    const parsed = Number.parseInt(hexBody.slice(i, i + 3), 16);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 4095) {
      return null;
    }
    values.push(parsed);
  }

  const rawArray = values as FingerTuple;
  const raw = tupleToFingerSensors(rawArray);
  const snappedArray = snapRawFlexArray(rawArray);
  const snapped = tupleToFingerSensors(snappedArray);
  const candidate = matchSnappedFlexArray(snappedArray);

  const bendPercent: FingerSensors = {
    thumb: rawAdcToBendPercent(raw.thumb, FLEX_CALIBRATION.straight.thumb, FLEX_CALIBRATION.bent.thumb),
    index: rawAdcToBendPercent(raw.index, FLEX_CALIBRATION.straight.index, FLEX_CALIBRATION.bent.index),
    middle: rawAdcToBendPercent(raw.middle, FLEX_CALIBRATION.straight.middle, FLEX_CALIBRATION.bent.middle),
    ring: rawAdcToBendPercent(raw.ring, FLEX_CALIBRATION.straight.ring, FLEX_CALIBRATION.bent.ring),
    pinky: rawAdcToBendPercent(raw.pinky, FLEX_CALIBRATION.straight.pinky, FLEX_CALIBRATION.bent.pinky),
  };

  return { raw, snapped, bendPercent, rawArray, snappedArray, candidate };
}

/**
 * Strictly parses a single trimmed BLE UTF-8 notification message.
 */
export function parseBlePacket(rawText: string): ParsedBlePacket {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { type: 'malformed', rawPayload: rawText, reason: 'Empty BLE payload.' };
  }

  if (trimmed === BLE_TEST_HELLO_PAYLOAD) {
    return { type: 'ble-test', rawPayload: trimmed, label: 'Hello' };
  }

  if (trimmed.startsWith('TEST:')) {
    const label = trimmed.slice(5).trim() || trimmed;
    return { type: 'ble-test', rawPayload: trimmed, label };
  }

  if (trimmed.startsWith('F:')) {
    const decoded = decodeHexFlexTelemetry(trimmed);
    if (!decoded) {
      return {
        type: 'malformed',
        rawPayload: trimmed,
        reason: `Malformed flex telemetry "${trimmed}". Expected F: followed by 15 hex chars.`,
      };
    }
    return {
      type: 'flex-telemetry',
      rawPayload: trimmed,
      raw: decoded.raw,
      snapped: decoded.snapped,
      bendPercent: decoded.bendPercent,
      rawArray: decoded.rawArray,
      snappedArray: decoded.snappedArray,
      candidate: decoded.candidate,
    };
  }

  const normalizedCode = trimmed.toUpperCase();
  const gesture = BLE_GESTURE_MAP[normalizedCode];
  if (gesture) {
    return {
      type: 'gesture',
      rawPayload: trimmed,
      code: gesture.code,
      label: gesture.label,
      gestureKind: gesture.kind,
    };
  }

  if (normalizedCode.startsWith('G:')) {
    return {
      type: 'malformed',
      rawPayload: trimmed,
      reason: `Unrecognized gesture packet "${trimmed}". Expected G:0..G:5 or G:X.`,
    };
  }

  return {
    type: 'malformed',
    rawPayload: trimmed,
    reason: `Malformed BLE packet "${trimmed}".`,
  };
}

export interface BleSupportStatus {
  supported: boolean;
  isSecureContext: boolean;
  reason?: string;
}

export interface BleStateEventInfo {
  deviceName?: string;
  error?: string | null;
  unexpectedDisconnect?: boolean;
  canReconnect?: boolean;
}

export interface BleCallbacks {
  onStateChange: (state: ConnectionState, info?: BleStateEventInfo) => void;
  onMessage: (rawText: string, transport?: 'notify' | 'read') => void;
}

const utf8Decoder = new TextDecoder('utf-8');

/**
 * Checks whether the current browser and context can run Web Bluetooth.
 */
export function getBleSupport(): BleSupportStatus {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      supported: false,
      isSecureContext: false,
      reason: 'Web Bluetooth is only available in a browser environment.',
    };
  }

  const isSecureContext = Boolean(window.isSecureContext);
  if (!isSecureContext) {
    return {
      supported: false,
      isSecureContext: false,
      reason: 'Web Bluetooth requires a secure context (HTTPS or localhost).',
    };
  }

  const hasBluetooth = 'bluetooth' in navigator && Boolean(navigator.bluetooth);
  if (!hasBluetooth) {
    return {
      supported: false,
      isSecureContext: true,
      reason:
        'Web Bluetooth is unsupported in this browser. Open Voxera in desktop Chrome or Microsoft Edge to pair the ESP32 glove.',
    };
  }

  return {
    supported: true,
    isSecureContext: true,
  };
}

/**
 * Decodes a BLE characteristic DataView payload as trimmed UTF-8 text.
 */
export function decodeBleUtf8(value: DataView): string {
  const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  return utf8Decoder.decode(bytes).replace(/\0/g, '').trim();
}

function formatBleError(error: unknown, stage: 'pair' | 'gatt' | 'service'): string {
  if (error instanceof Error) {
    if (error.name === 'SecurityError') {
      return 'Bluetooth access was blocked by browser security settings or an insecure origin.';
    }
    if (error.name === 'NotFoundError') {
      if (stage === 'service') {
        return `Required Voxera GATT service (${BLE_SERVICE_UUID}) or characteristic (${BLE_CHARACTERISTIC_UUID}) was not found on the device.`;
      }
      return 'Voxera-Glove was not found. Make sure the ESP32 is powered on, advertising as "Voxera-Glove", and nearby.';
    }
    if (error.name === 'NetworkError') {
      return 'Unable to connect to the ESP32 GATT server. Power-cycle the glove and try again.';
    }
    if (error.name === 'NotSupportedError') {
      return 'The ESP32 characteristic does not support BLE notifications.';
    }
    return error.message || 'Unexpected Bluetooth communication error.';
  }
  return 'Unexpected Bluetooth communication error.';
}

function isUserPickerCancellation(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.name === 'NotFoundError' &&
    /cancel/i.test(error.message)
  );
}

/**
 * Manages manual Web Bluetooth pairing, GATT discovery, UTF-8 notification decoding,
 * manual disconnect, unexpected connection drop reporting, and reconnect attempts.
 */
export class VoxeraBleClient {
  private device: BluetoothDevice | null = null;
  private characteristic: BluetoothRemoteGATTCharacteristic | null = null;
  private callbacks: BleCallbacks | null = null;
  private manualDisconnectRequested = false;
  private activeSessionId = 0;

  private readonly onCharacteristicValueChanged = (event: Event) => {
    const target = event.target as BluetoothRemoteGATTCharacteristic | null;
    if (!target?.value) return;

    const decoded = decodeBleUtf8(target.value);
    if (!decoded) return;

    // Emit each non-empty line cleanly in case multiple notifications arrive batched
    for (const part of decoded.split(/[\r\n]+/)) {
      const clean = part.trim();
      if (clean) {
        this.callbacks?.onMessage(clean, 'notify');
      }
    }
  };

  private readonly onGattServerDisconnected = () => {
    this.detachCharacteristicListeners();

    const deviceName = this.device?.name || BLE_DEVICE_NAME;
    const wasManual = this.manualDisconnectRequested;
    this.manualDisconnectRequested = false;

    if (wasManual) {
      return;
    }

    this.callbacks?.onStateChange('disconnected', {
      deviceName,
      error: `Lost connection to ${deviceName}. Check ESP32 power and try reconnecting.`,
      unexpectedDisconnect: true,
      canReconnect: Boolean(this.device?.gatt),
    });
  };

  hasReconnectableDevice(): boolean {
    return Boolean(this.device?.gatt);
  }

  getDeviceName(): string | undefined {
    return this.device?.name || undefined;
  }

  /**
   * Opens the browser's Bluetooth device picker for "Voxera-Glove" and connects.
   */
  async connect(callbacks: BleCallbacks): Promise<void> {
    this.callbacks = callbacks;
    const support = getBleSupport();
    if (!support.supported) {
      callbacks.onStateChange('error', {
        error: support.reason,
        unexpectedDisconnect: false,
        canReconnect: false,
      });
      return;
    }

    const sessionId = ++this.activeSessionId;
    this.manualDisconnectRequested = false;
    callbacks.onStateChange('connecting', {
      deviceName: BLE_DEVICE_NAME,
      error: null,
      unexpectedDisconnect: false,
      canReconnect: false,
    });

    let selectedDevice: BluetoothDevice;
    try {
      selectedDevice = await navigator.bluetooth!.requestDevice({
        filters: [{ name: BLE_DEVICE_NAME }, { services: [BLE_SERVICE_UUID] }],
        optionalServices: [BLE_SERVICE_UUID],
      });
    } catch (error) {
      if (sessionId !== this.activeSessionId) return;
      if (isUserPickerCancellation(error)) {
        callbacks.onStateChange('disconnected', {
          deviceName: this.device?.name || undefined,
          error: null,
          unexpectedDisconnect: false,
          canReconnect: Boolean(this.device?.gatt),
        });
        return;
      }

      callbacks.onStateChange('error', {
        error: formatBleError(error, 'pair'),
        unexpectedDisconnect: false,
        canReconnect: Boolean(this.device?.gatt),
      });
      return;
    }

    if (sessionId !== this.activeSessionId) return;

    await this.teardownCurrentConnection(true);
    this.bindDevice(selectedDevice);
    await this.openGattSession(selectedDevice, sessionId);
  }

  /**
   * Attempts to reconnect to the previously paired ESP32 without re-opening the picker
   * when possible, or falls back to the picker if no device reference remains.
   */
  async reconnect(callbacks: BleCallbacks): Promise<void> {
    this.callbacks = callbacks;
    if (!this.device?.gatt) {
      await this.connect(callbacks);
      return;
    }

    const support = getBleSupport();
    if (!support.supported) {
      callbacks.onStateChange('error', {
        error: support.reason,
        unexpectedDisconnect: false,
        canReconnect: false,
      });
      return;
    }

    const sessionId = ++this.activeSessionId;
    this.manualDisconnectRequested = false;
    callbacks.onStateChange('connecting', {
      deviceName: this.device.name || BLE_DEVICE_NAME,
      error: null,
      unexpectedDisconnect: false,
      canReconnect: true,
    });

    await this.openGattSession(this.device, sessionId);
  }

  /**
   * Cleanly disconnects from the ESP32 GATT server on user request.
   */
  async disconnect(): Promise<void> {
    this.activeSessionId++;
    const deviceName = this.device?.name || undefined;
    await this.teardownCurrentConnection(false);

    this.callbacks?.onStateChange('disconnected', {
      deviceName,
      error: null,
      unexpectedDisconnect: false,
      canReconnect: Boolean(this.device?.gatt),
    });
  }

  /**
   * Manually triggers a GATT Read on the active characteristic (for diagnostics).
   */
  async readOnce(): Promise<void> {
    if (!this.characteristic || !this.device?.gatt?.connected) return;
    try {
      const value = await this.characteristic.readValue();
      const decoded = decodeBleUtf8(value);
      if (decoded.length > 0) {
        for (const part of decoded.split(/[\r\n]+/)) {
          const clean = part.trim();
          if (clean) {
            this.callbacks?.onMessage(clean, 'read');
          }
        }
      }
    } catch {
      // Ignore transient read errors
    }
  }

  private bindDevice(device: BluetoothDevice) {
    if (this.device && this.device !== device) {
      this.device.removeEventListener('gattserverdisconnected', this.onGattServerDisconnected);
    }
    this.device = device;
    device.removeEventListener('gattserverdisconnected', this.onGattServerDisconnected);
    device.addEventListener('gattserverdisconnected', this.onGattServerDisconnected);
  }

  private async openGattSession(device: BluetoothDevice, sessionId: number): Promise<void> {
    const deviceName = device.name || BLE_DEVICE_NAME;

    if (!device.gatt) {
      this.callbacks?.onStateChange('error', {
        deviceName,
        error: 'Selected Bluetooth device does not expose a GATT server.',
        unexpectedDisconnect: false,
        canReconnect: false,
      });
      return;
    }

    let server: BluetoothRemoteGATTServer;
    try {
      server = device.gatt.connected ? device.gatt : await device.gatt.connect();
    } catch (error) {
      if (sessionId !== this.activeSessionId) return;
      this.callbacks?.onStateChange('error', {
        deviceName,
        error: formatBleError(error, 'gatt'),
        unexpectedDisconnect: false,
        canReconnect: true,
      });
      return;
    }

    if (sessionId !== this.activeSessionId) {
      if (server.connected) server.disconnect();
      return;
    }

    let characteristic: BluetoothRemoteGATTCharacteristic;
    try {
      const service = await server.getPrimaryService(BLE_SERVICE_UUID);
      characteristic = await service.getCharacteristic(BLE_CHARACTERISTIC_UUID);

      this.detachCharacteristicListeners();
      this.characteristic = characteristic;
      characteristic.addEventListener(
        'characteristicvaluechanged',
        this.onCharacteristicValueChanged
      );
      await characteristic.startNotifications();
    } catch (error) {
      this.detachCharacteristicListeners();
      if (server.connected) {
        this.manualDisconnectRequested = true;
        server.disconnect();
      }
      if (sessionId !== this.activeSessionId) return;

      this.callbacks?.onStateChange('error', {
        deviceName,
        error: formatBleError(error, 'service'),
        unexpectedDisconnect: false,
        canReconnect: Boolean(this.device?.gatt),
      });
      return;
    }

    if (sessionId !== this.activeSessionId) {
      this.detachCharacteristicListeners();
      if (server.connected) server.disconnect();
      return;
    }

    this.callbacks?.onStateChange('connected', {
      deviceName,
      error: null,
      unexpectedDisconnect: false,
      canReconnect: true,
    });

    // Exercise the Read property safely in case an initial value is already present.
    try {
      const initialValue = await characteristic.readValue();
      if (sessionId !== this.activeSessionId) return;
      const decoded = decodeBleUtf8(initialValue);
      if (decoded.length > 0) {
        for (const part of decoded.split(/[\r\n]+/)) {
          const clean = part.trim();
          if (clean) {
            this.callbacks?.onMessage(clean, 'read');
          }
        }
      }
    } catch {
      // Ignore initial read errors when the peripheral relies purely on Notify.
    }
  }

  private detachCharacteristicListeners() {
    if (!this.characteristic) return;
    this.characteristic.removeEventListener(
      'characteristicvaluechanged',
      this.onCharacteristicValueChanged
    );
    this.characteristic = null;
  }

  private async teardownCurrentConnection(clearDeviceListener: boolean): Promise<void> {
    const activeChar = this.characteristic;
    this.detachCharacteristicListeners();

    if (activeChar && this.device?.gatt?.connected) {
      try {
        await activeChar.stopNotifications();
      } catch {
        // Ignore stopNotifications failures if link already dropped.
      }
    }

    if (this.device?.gatt?.connected) {
      this.manualDisconnectRequested = true;
      this.device.gatt.disconnect();
    } else {
      this.manualDisconnectRequested = false;
    }

    if (clearDeviceListener && this.device) {
      this.device.removeEventListener('gattserverdisconnected', this.onGattServerDisconnected);
      this.device = null;
    }
  }
}

export const voxeraBleClient = new VoxeraBleClient();
