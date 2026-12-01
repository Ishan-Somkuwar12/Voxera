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
      // ignore
    }
    return [];
  });

  const [phraseWords, setPhraseWords] = useState<string[]>([]);

  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>(() => ({
    connected: false,
    deviceName: 'ESP32-SignGlove-BLE',
    batteryLevel: 88,
    signalStrength: 92,
    packetRate: 60,
    lastSeen: new Date(),
    fingerSensors: { thumb: 10, index: 12, middle: 10, ring: 10, pinky: 12 },
    imu: { pitch: 0, roll: 0, yaw: 0 },
  }));

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('voxera-history', JSON.stringify(history.slice(0, MAX_HISTORY)));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  // Push new gesture reading
  const pushGesture = useCallback(
    (
      label: string,
      confidence: number,
      source: DataSource = 'simulated',
      latencyMs = 24
    ) => {
      const id = crypto.randomUUID();
      const timestamp = new Date();

      const reading: GestureReading = {
        id,
        label,
        confidence,
        timestamp,
        source,
        latencyMs,
      };

      setCurrentGesture(reading);

      // Add to history
      const historyItem: TranslationHistoryItem = {
        id,
        text: label,
        confidence,
        timestamp,
        source,
        latencyMs,
      };
      setHistory(prev => [historyItem, ...prev].slice(0, MAX_HISTORY));

      // Append to phrase builder
      setPhraseWords(prev => [...prev, label]);

      // Update simulated sensor telemetry matching this gesture
      const match = SUPPORTED_GESTURES.find(
        g => g.label.toLowerCase() === label.toLowerCase()
      );
      if (match) {
        setDeviceStatus(prev => ({
          ...prev,
          lastSeen: timestamp,
          fingerSensors: match.fingerFlex,
          imu: match.imu,
        }));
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

  const addCustomWordToPhrase = useCallback((word: string) => {
    if (word && word.trim()) {
      setPhraseWords(prev => [...prev, word.trim()]);
    }
  }, []);

  const toggleDeviceConnection = useCallback(() => {
    setDeviceStatus(prev => ({
      ...prev,
      connected: !prev.connected,
      lastSeen: new Date(),
    }));
  }, []);

  return {
    currentGesture,
    history,
    phraseWords,
    deviceStatus,
    pushGesture,
    clearHistory,
    clearPhrase,
    backspacePhrase,
    addCustomWordToPhrase,
    toggleDeviceConnection,
    setDeviceStatus,
  };
}
