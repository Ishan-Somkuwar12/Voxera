import { useState, useCallback, useEffect, useRef } from 'react';
import type {
  BleGestureKind,
  BlePacketLogEntry,
  ConnectionState,
  DataSource,
  DeviceStatus,
  FingerSensors,
  GestureReading,
  TranslationHistoryItem,
} from '../types';
import { BLE_DEMO_GESTURES, DEMO_GESTURES, SUPPORTED_GESTURES } from '../lib/constants';
import {
  DEFAULT_MAX_HISTORY,
  HISTORY_STORAGE_KEY,
  parseStoredHistory,
  serializeStoredHistory,
} from '../lib/historyStorage';
import {
  BLE_DEVICE_NAME,
  FLEX_CALIBRATION,
  SNAP_GESTURE_CONFIG,
  createSnapGestureTrackerState,
  getBleSupport,
  parseBlePacket,
  stepSnapGestureTracker,
  voxeraBleClient,
  type BleStateEventInfo,
} from '../services/ble';

function bendPercentToSimulatedAdc(bendPercent: number, straight: number, bent: number): number {
  const clamped = Math.max(0, Math.min(100, bendPercent));
  const interpolated = straight - (clamped / 100) * (straight - bent);
  return Math.round(interpolated);
}

function buildSimulatedFlex(fingerFlex: FingerSensors): {
  bendPercent: FingerSensors;
  rawAdc: FingerSensors;
} {
  return {
    bendPercent: fingerFlex,
    rawAdc: {
      thumb: bendPercentToSimulatedAdc(
        fingerFlex.thumb,
        FLEX_CALIBRATION.straight.thumb,
        FLEX_CALIBRATION.bent.thumb
      ),
      index: bendPercentToSimulatedAdc(
        fingerFlex.index,
        FLEX_CALIBRATION.straight.index,
        FLEX_CALIBRATION.bent.index
      ),
      middle: bendPercentToSimulatedAdc(
        fingerFlex.middle,
        FLEX_CALIBRATION.straight.middle,
        FLEX_CALIBRATION.bent.middle
      ),
      ring: bendPercentToSimulatedAdc(
        fingerFlex.ring,
        FLEX_CALIBRATION.straight.ring,
        FLEX_CALIBRATION.bent.ring
      ),
      pinky: bendPercentToSimulatedAdc(
        fingerFlex.pinky,
        FLEX_CALIBRATION.straight.pinky,
        FLEX_CALIBRATION.bent.pinky
      ),
    },
  };
}

const MAX_HISTORY = DEFAULT_MAX_HISTORY;
const MAX_PHRASE_WORDS = 30;

interface PushOptions {
  shouldAutoSpeak?: boolean;
  gestureKind?: BleGestureKind;
  skipPhraseBuilder?: boolean;
  skipHistory?: boolean;
}

export function useGestureData() {
  const [currentGesture, setCurrentGesture] = useState<GestureReading | null>(null);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      return parseStoredHistory(stored, MAX_HISTORY);
    } catch {
      return [];
    }
  });

  const [phraseWords, setPhraseWords] = useState<string[]>([]);

  const bleSupport = getBleSupport();
  const isBleSupported = bleSupport.supported;
  const isBleSecureContext = bleSupport.isSecureContext;
  const bleSupportReason = bleSupport.reason;

  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(() => ({
    connected: false,
    connectionState: 'disconnected',
    connectionError: null,
    bleProtocolError: null,
    unexpectedDisconnect: false,
    canReconnect: false,
    deviceName: BLE_DEVICE_NAME,
    calibrationStatus: 'uncalibrated',
    telemetrySource: 'none',
    bleNotificationCount: 0,
  }));

  const [blePacketLogs, setBlePacketLogs] = useState<BlePacketLogEntry[]>([]);
  const appendBleLog = useCallback(
    (transport: 'notify' | 'read', raw: string, summary: string, ok: boolean) => {
      const entry: BlePacketLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date(),
        transport,
        raw,
        summary,
        ok,
      };
      setBlePacketLogs(prev => [entry, ...prev].slice(0, 15));
    },
    []
  );
  const clearBleLogs = useCallback(() => setBlePacketLogs([]), []);

  // Tracks the last recognized G:1..G:5 gesture since the last G:0 neutral posture
  const lastRecognizedGestureCodeRef = useRef<string | null>(null);
  // Tracks the last BLE gesture code reflected in TranslationDisplay (G:0..G:5 or G:X)
  const lastDisplayedBleCodeRef = useRef<string | null>(null);
  // Tracks 3-packet stability + neutral gate for snapped F: flex telemetry
  const snapTrackerRef = useRef(createSnapGestureTrackerState());
  const lastFlexTelemetryAtRef = useRef<number>(0);

  const [demoActive, setDemoActive] = useState(false);
  const [isDemoAutoPlaying, setIsDemoAutoPlaying] = useState(false);
  const demoTimerRef = useRef<number | null>(null);
  const demoIndexRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, serializeStoredHistory(history, MAX_HISTORY));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const pushGesture = useCallback(
    (
      label: string,
      confidence?: number,
      source: DataSource = 'manual',
      latencyMs?: number,
      rawPayload?: string,
      options?: PushOptions
    ) => {
      const cleanLabel = label.trim();
      if (!cleanLabel) return null;

      const id = crypto.randomUUID();
      const timestamp = new Date();
      const hasRecognitionMetrics = source === 'simulated';

      const reading: GestureReading = {
        id,
        label: cleanLabel,
        confidence: hasRecognitionMetrics ? confidence : undefined,
        timestamp,
        source,
        latencyMs: hasRecognitionMetrics ? latencyMs : undefined,
        rawPayload,
        shouldAutoSpeak: options?.shouldAutoSpeak ?? true,
        gestureKind: options?.gestureKind,
      };

      setCurrentGesture(reading);

      if (!options?.skipHistory) {
        const historyItem: TranslationHistoryItem = {
          id,
          text: cleanLabel,
          confidence: reading.confidence,
          timestamp,
          source,
          latencyMs: reading.latencyMs,
          rawPayload,
        };
        setHistory(prev => [historyItem, ...prev].slice(0, MAX_HISTORY));
      }

      if (source !== 'ble-test' && !options?.skipPhraseBuilder) {
        setPhraseWords(prev => [...prev, cleanLabel].slice(-MAX_PHRASE_WORDS));
      }

      if (source === 'simulated') {
        const stdMatch = SUPPORTED_GESTURES.find(
          g => g.label.toLowerCase() === cleanLabel.toLowerCase()
        );
        const bleMatch = BLE_DEMO_GESTURES.find(
          g => g.label.toLowerCase() === cleanLabel.toLowerCase()
        );
        const flexProfile = stdMatch?.fingerFlex ?? bleMatch?.fingerFlex;
        if (flexProfile) {
          const simulated = buildSimulatedFlex(flexProfile);
          setDeviceStatus(prev => ({
            ...prev,
            lastSeen: timestamp,
            telemetrySource: prev.connected ? prev.telemetrySource : 'simulated',
            fingerSensors: prev.connected ? prev.fingerSensors : simulated.bendPercent,
            rawFlexAdc: prev.connected ? prev.rawFlexAdc : simulated.rawAdc,
            snappedFlexAdc: prev.connected ? prev.snappedFlexAdc : undefined,
          }));
        }
      }

      return reading;
    },
    []
  );

  const handleBleMessage = useCallback(
    (rawText: string, transport: 'notify' | 'read' = 'notify') => {
      const receivedAt = new Date();
      const parsed = parseBlePacket(rawText);
      const notifyDelta = transport === 'notify' ? 1 : 0;

      if (parsed.type === 'flex-telemetry') {
        lastFlexTelemetryAtRef.current = receivedAt.getTime();
        const transition = stepSnapGestureTracker(
          snapTrackerRef.current,
          parsed.candidate,
          SNAP_GESTURE_CONFIG.stabilityCount
        );

        const snapStateSummary =
          transition.status === 'stabilizing'
            ? `${transition.code} (${transition.count}/${transition.required})`
            : transition.status === 'suppressed'
              ? `${transition.code} (${transition.reason === 'awaiting-neutral' ? 'awaiting neutral G:0' : 'already triggered'})`
              : transition.status === 'unknown'
                ? 'Unknown gesture (3/3)'
                : `${transition.code} -> ${transition.label}`;

        appendBleLog(
          transport,
          parsed.rawPayload,
          `ADC [${parsed.rawArray.join(', ')}] -> Snap [${parsed.snappedArray.join(', ')}] -> ${snapStateSummary}`,
          true
        );

        const stablePacket =
          transition.status === 'neutral' ||
          transition.status === 'unknown' ||
          transition.status === 'recognized'
            ? {
                code: transition.code,
                label: transition.label,
                kind:
                  transition.status === 'neutral'
                    ? ('neutral' as const)
                    : transition.status === 'unknown'
                      ? ('unknown' as const)
                      : ('gesture' as const),
                receivedAt,
              }
            : null;

        setDeviceStatus(prev => ({
          ...prev,
          lastSeen: receivedAt,
          lastTelemetryAt: receivedAt,
          bleNotificationCount: prev.bleNotificationCount + notifyDelta,
          bleProtocolError: null,
          calibrationStatus: 'calibrated',
          telemetrySource: 'device',
          fingerSensors: parsed.bendPercent,
          rawFlexAdc: parsed.raw,
          snappedFlexAdc: parsed.snapped,
          lastBleMessage: {
            raw: parsed.rawPayload,
            receivedAt,
            kind: 'flex-telemetry',
          },
          lastGesturePacket: stablePacket ?? prev.lastGesturePacket,
        }));

        if (transition.status === 'neutral') {
          lastRecognizedGestureCodeRef.current = null;
          if (transition.becameNeutral || lastDisplayedBleCodeRef.current !== transition.code) {
            lastDisplayedBleCodeRef.current = transition.code;
            pushGesture(transition.label, undefined, 'device', undefined, parsed.rawPayload, {
              shouldAutoSpeak: false,
              gestureKind: 'neutral',
              skipPhraseBuilder: true,
              skipHistory: true,
            });
          }
        } else if (transition.status === 'unknown') {
          // Unknown gesture must neither trigger speech nor reset neutral lock
          if (transition.changed || lastDisplayedBleCodeRef.current !== transition.code) {
            lastDisplayedBleCodeRef.current = transition.code;
            pushGesture(transition.label, undefined, 'device', undefined, parsed.rawPayload, {
              shouldAutoSpeak: false,
              gestureKind: 'unknown',
              skipPhraseBuilder: true,
              skipHistory: true,
            });
          }
        } else if (transition.status === 'recognized') {
          lastRecognizedGestureCodeRef.current = transition.code;
          lastDisplayedBleCodeRef.current = transition.code;
          pushGesture(transition.label, undefined, 'device', undefined, parsed.rawPayload, {
            shouldAutoSpeak: true,
            gestureKind: 'gesture',
          });
        }
        return;
      }

      if (parsed.type === 'malformed') {
        appendBleLog(transport, parsed.rawPayload, parsed.reason, false);
        setDeviceStatus(prev => ({
          ...prev,
          lastSeen: receivedAt,
          bleNotificationCount: prev.bleNotificationCount + notifyDelta,
          bleProtocolError: parsed.reason,
          lastBleMessage: {
            raw: parsed.rawPayload,
            receivedAt,
            kind: 'malformed',
          },
        }));
        return;
      }

      if (parsed.type === 'ble-test') {
        appendBleLog(transport, parsed.rawPayload, `Test: ${parsed.label}`, true);
        setDeviceStatus(prev => ({
          ...prev,
          lastSeen: receivedAt,
          bleNotificationCount: prev.bleNotificationCount + notifyDelta,
          bleProtocolError: null,
          lastBleMessage: {
            raw: parsed.rawPayload,
            receivedAt,
            kind: 'connection-test',
          },
        }));
        pushGesture(parsed.label, undefined, 'ble-test', undefined, parsed.rawPayload, {
          shouldAutoSpeak: true,
          skipPhraseBuilder: true,
        });
        return;
      }

      // Direct BLE gesture packet (G:0..G:5, G:X)
      const isFlexSnapStreamActive = receivedAt.getTime() - lastFlexTelemetryAtRef.current < 3000;
      if (isFlexSnapStreamActive && parsed.gestureKind !== 'gesture') {
        appendBleLog(
          transport,
          parsed.rawPayload,
          `${parsed.code} -> ${parsed.label} (snap telemetry active)`,
          true
        );
        setDeviceStatus(prev => ({
          ...prev,
          lastSeen: receivedAt,
          bleNotificationCount: prev.bleNotificationCount + notifyDelta,
          bleProtocolError: null,
          lastBleMessage: {
            raw: parsed.rawPayload,
            receivedAt,
            kind: 'gesture',
          },
        }));
        return;
      }

      appendBleLog(transport, parsed.rawPayload, `${parsed.code} -> ${parsed.label}`, true);
      setDeviceStatus(prev => ({
        ...prev,
        lastSeen: receivedAt,
        bleNotificationCount: prev.bleNotificationCount + notifyDelta,
        bleProtocolError: null,
        lastBleMessage: {
          raw: parsed.rawPayload,
          receivedAt,
          kind: 'gesture',
        },
        lastGesturePacket: {
          code: parsed.code,
          label: parsed.label,
          kind: parsed.gestureKind,
          receivedAt,
        },
      }));

      if (parsed.gestureKind === 'neutral') {
        // G:0 clears duplicate lock and arms the neutral gate for the next gesture
        lastRecognizedGestureCodeRef.current = null;
        snapTrackerRef.current.neutralSeen = true;
        snapTrackerRef.current.lastTriggeredCode = null;
        if (lastDisplayedBleCodeRef.current !== parsed.code) {
          lastDisplayedBleCodeRef.current = parsed.code;
          pushGesture(parsed.label, undefined, 'device', undefined, parsed.rawPayload, {
            shouldAutoSpeak: false,
            gestureKind: 'neutral',
            skipPhraseBuilder: true,
            skipHistory: true,
          });
        }
        return;
      }

      if (parsed.gestureKind === 'unknown') {
        // G:X must NOT trigger speech and must NOT reset neutral lock
        if (lastDisplayedBleCodeRef.current !== parsed.code) {
          lastDisplayedBleCodeRef.current = parsed.code;
          pushGesture(parsed.label, undefined, 'device', undefined, parsed.rawPayload, {
            shouldAutoSpeak: false,
            gestureKind: 'unknown',
            skipPhraseBuilder: true,
            skipHistory: true,
          });
        }
        return;
      }

      // G:1..G:5 recognized phrase
      if (lastRecognizedGestureCodeRef.current === parsed.code) {
        // Already recognized without returning to G:0 neutral: keep speech & history suppressed
        if (lastDisplayedBleCodeRef.current !== parsed.code) {
          lastDisplayedBleCodeRef.current = parsed.code;
          pushGesture(parsed.label, undefined, 'device', undefined, parsed.rawPayload, {
            shouldAutoSpeak: false,
            gestureKind: 'gesture',
            skipPhraseBuilder: true,
            skipHistory: true,
          });
        }
        return;
      }

      lastRecognizedGestureCodeRef.current = parsed.code;
      lastDisplayedBleCodeRef.current = parsed.code;
      snapTrackerRef.current.neutralSeen = false;
      snapTrackerRef.current.lastTriggeredCode = parsed.code;
      pushGesture(parsed.label, undefined, 'device', undefined, parsed.rawPayload, {
        shouldAutoSpeak: true,
        gestureKind: 'gesture',
      });
    },
    [pushGesture, appendBleLog]
  );

  const stopDemoAutoLoop = useCallback(() => {
    if (demoTimerRef.current !== null) {
      window.clearInterval(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    setIsDemoAutoPlaying(false);
  }, []);

  useEffect(() => stopDemoAutoLoop, [stopDemoAutoLoop]);

  const createBleCallbacks = useCallback(
    () => ({
      onStateChange: (state: ConnectionState, info?: BleStateEventInfo) => {
        if (state === 'connected') {
          stopDemoAutoLoop();
          setDemoActive(false);
          snapTrackerRef.current = createSnapGestureTrackerState();
          lastFlexTelemetryAtRef.current = 0;
          lastRecognizedGestureCodeRef.current = null;
          lastDisplayedBleCodeRef.current = null;
        }
        if (state === 'disconnected' || state === 'error') {
          snapTrackerRef.current = createSnapGestureTrackerState();
          lastFlexTelemetryAtRef.current = 0;
          lastRecognizedGestureCodeRef.current = null;
          lastDisplayedBleCodeRef.current = null;
        }

        setDeviceStatus(prev => ({
          ...prev,
          connected: state === 'connected',
          connectionState: state,
          connectionError: info?.error ?? null,
          bleProtocolError: state === 'connected' ? null : prev.bleProtocolError,
          unexpectedDisconnect: info?.unexpectedDisconnect ?? false,
          canReconnect: info?.canReconnect ?? voxeraBleClient.hasReconnectableDevice(),
          deviceName: info?.deviceName ?? prev.deviceName,
          lastSeen: state === 'connected' ? new Date() : prev.lastSeen,
          bleNotificationCount: state === 'connected' ? 0 : prev.bleNotificationCount,
          calibrationStatus:
            state === 'connected' ? prev.calibrationStatus : 'uncalibrated',
          telemetrySource:
            state === 'connected'
              ? 'none'
              : state === 'disconnected' || state === 'error'
                ? prev.telemetrySource === 'simulated'
                  ? 'simulated'
                  : 'none'
                : prev.telemetrySource,
          fingerSensors:
            state === 'connected'
              ? undefined
              : prev.telemetrySource === 'simulated'
                ? prev.fingerSensors
                : undefined,
          rawFlexAdc: state === 'connected' ? prev.rawFlexAdc : undefined,
          snappedFlexAdc: state === 'connected' ? prev.snappedFlexAdc : undefined,
          lastGesturePacket: state === 'connected' ? prev.lastGesturePacket : null,
        }));
      },
      onMessage: (rawText: string, transport?: 'notify' | 'read') => {
        handleBleMessage(rawText, transport);
      },
    }),
    [handleBleMessage, stopDemoAutoLoop]
  );

  const connectBle = useCallback(async () => {
    await voxeraBleClient.connect(createBleCallbacks());
  }, [createBleCallbacks]);

  const reconnectBle = useCallback(async () => {
    await voxeraBleClient.reconnect(createBleCallbacks());
  }, [createBleCallbacks]);

  const disconnectBle = useCallback(async () => {
    await voxeraBleClient.disconnect();
  }, []);

  const readBleNow = useCallback(async () => {
    await voxeraBleClient.readOnce();
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const clearPhrase = useCallback(() => {
    setPhraseWords([]);
  }, []);

  const appendPhraseWord = useCallback((word: string) => {
    const clean = word.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    setPhraseWords(prev => [...prev, clean].slice(-MAX_PHRASE_WORDS));
  }, []);

  const backspacePhrase = useCallback(() => {
    setPhraseWords(prev => prev.slice(0, -1));
  }, []);

  const clearSimulatedTelemetry = useCallback(() => {
    setDeviceStatus(prev => ({
      ...prev,
      telemetrySource: prev.connected && prev.rawFlexAdc ? 'device' : 'none',
      fingerSensors: prev.connected && prev.rawFlexAdc ? prev.fingerSensors : undefined,
      rawFlexAdc: prev.connected ? prev.rawFlexAdc : undefined,
      snappedFlexAdc: prev.connected ? prev.snappedFlexAdc : undefined,
    }));
  }, []);

  const startDemoMode = useCallback(() => {
    setDemoActive(true);
    demoIndexRef.current = 1;
    const first = DEMO_GESTURES[0];
    return pushGesture(first.label, first.simulatedConfidence, 'simulated', first.simulatedLatencyMs);
  }, [pushGesture]);

  const stopDemoMode = useCallback(() => {
    stopDemoAutoLoop();
    setDemoActive(false);
    clearSimulatedTelemetry();
  }, [clearSimulatedTelemetry, stopDemoAutoLoop]);

  const startDemoAutoLoop = useCallback(
    (intervalMs = 3500) => {
      stopDemoAutoLoop();
      setDemoActive(true);
      setIsDemoAutoPlaying(true);

      const triggerNext = () => {
        const gesture = DEMO_GESTURES[demoIndexRef.current % DEMO_GESTURES.length];
        demoIndexRef.current++;
        return pushGesture(
          gesture.label,
          gesture.simulatedConfidence,
          'simulated',
          gesture.simulatedLatencyMs
        );
      };

      const initial = triggerNext();
      demoTimerRef.current = window.setInterval(() => {
        triggerNext();
      }, intervalMs);

      return initial;
    },
    [pushGesture, stopDemoAutoLoop]
  );

  return {
    currentGesture,
    history,
    phraseWords,
    deviceStatus,
    blePacketLogs,
    isBleSupported,
    isBleSecureContext,
    bleSupportReason,
    demoActive,
    isDemoAutoPlaying,
    pushGesture,
    clearHistory,
    clearPhrase,
    appendPhraseWord,
    backspacePhrase,
    clearSimulatedTelemetry,
    clearBleLogs,
    connectBle,
    reconnectBle,
    disconnectBle,
    readBleNow,
    setDeviceStatus,
    startDemoMode,
    stopDemoMode,
    startDemoAutoLoop,
    stopDemoAutoLoop,
  };
}
