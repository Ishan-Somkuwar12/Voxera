import { useState, useCallback, useEffect } from 'react';
import type { GestureReading, TranslationHistoryItem, DeviceStatus, DataSource } from '../types';
import { SUPPORTED_GESTURES } from '../lib/constants';

const MAX_HISTORY = 50;

export function useGestureData() {
  const [currentGesture, setCurrentGesture] = useState<GestureReading | null>(null);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('voxera-history');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.map((item: TranslationHistoryItem) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  const [phraseWords, setPhraseWords] = useState<string[]>([]);

  // Hardware stays disconnected until Phase 3 Web Bluetooth BLE pairing is implemented
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(() => ({
    connected: false,
    connectionState: 'disconnected',
    connectionError: null,
    deviceName: 'ESP32 WROOM-32 Glove (Phase 3)',
    calibrationStatus: 'uncalibrated',
    telemetrySource: 'none',
  }));

  const isBleSupported =
    typeof navigator !== 'undefined' && 'bluetooth' in navigator;

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('voxera-history', JSON.stringify(history.slice(0, MAX_HISTORY)));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  // Push new gesture or manual phrase reading
  const pushGesture = useCallback(
    (
      label: string,
      confidence?: number,
      source: DataSource = 'manual',
      latencyMs?: number
    ) => {
      const cleanLabel = label.trim();
      if (!cleanLabel) return null;

      const id = crypto.randomUUID();
      const timestamp = new Date();

      // Manual inputs never report recognition confidence or hardware latency
      const reading: GestureReading = {
        id,
        label: cleanLabel,
        confidence: source === 'manual' ? undefined : confidence,
        timestamp,
        source,
        latencyMs: source === 'manual' ? undefined : latencyMs,
      };

      setCurrentGesture(reading);

      const historyItem: TranslationHistoryItem = {
        id,
        text: cleanLabel,
        confidence: reading.confidence,
        timestamp,
        source,
        latencyMs: reading.latencyMs,
      };
      setHistory(prev => [historyItem, ...prev].slice(0, MAX_HISTORY));

      setPhraseWords(prev => [...prev, cleanLabel]);

      // Update simulated telemetry preview only when triggered from the Diagnostics simulator
      if (source === 'simulated') {
        const match = SUPPORTED_GESTURES.find(
          g => g.label.toLowerCase() === cleanLabel.toLowerCase()
        );
        if (match) {
          setDeviceStatus(prev => ({
            ...prev,
            lastSeen: timestamp,
            telemetrySource: prev.connected ? 'device' : 'simulated',
            fingerSensors: match.fingerFlex,
            imu: match.imu,
          }));
        }
      }

      return reading;
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem('voxera-history');
    } catch {
      // ignore
    }
  }, []);

  const clearPhrase = useCallback(() => setPhraseWords([]), []);

  const backspacePhrase = useCallback(() => {
    setPhraseWords(prev => prev.slice(0, -1));
  }, []);

  const clearSimulatedTelemetry = useCallback(() => {
    setDeviceStatus(prev => ({
      ...prev,
      telemetrySource: prev.connected ? 'device' : 'none',
      fingerSensors: prev.connected ? prev.fingerSensors : undefined,
      imu: prev.connected ? prev.imu : undefined,
    }));
  }, []);

  return {
    currentGesture,
    history,
    phraseWords,
    deviceStatus,
    isBleSupported,
    pushGesture,
    clearHistory,
    clearPhrase,
    backspacePhrase,
    clearSimulatedTelemetry,
    setDeviceStatus,
  };
}
