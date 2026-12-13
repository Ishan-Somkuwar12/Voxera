import { useState } from 'react';
import type { AppSettings, VoiceSettings } from '../types';

const SETTINGS_VERSION = 2;

const DEFAULT_SETTINGS: AppSettings = {
  settingsVersion: SETTINGS_VERSION,
  voice: {
    language: 'en-US',
    voiceURI: '',
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    autoSpeak: true,
    engine: 'hybrid',
  },
  showConfidence: true,
  demoMode: true,
  phraseBuilderMode: true,
  audioFeedback: true,
};

function sanitizeNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

function sanitizeEngine(
  engine: unknown,
  settingsVersion: unknown
): VoiceSettings['engine'] {
  // Upgrade legacy v1 settings (which only had 'webspeech') once to reliable 'hybrid' mode
  if (typeof settingsVersion !== 'number' || settingsVersion < SETTINGS_VERSION) {
    return 'hybrid';
  }
  if (engine === 'hybrid' || engine === 'webspeech' || engine === 'audio') {
    return engine;
  }
  return DEFAULT_SETTINGS.voice.engine;
}

function loadSettings(): AppSettings {
  try {
    const stored =
      localStorage.getItem('voxera-settings') || localStorage.getItem('signspeak-settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      const parsedVoice = parsed.voice || {};
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        settingsVersion: SETTINGS_VERSION,
        voice: {
          language:
            typeof parsedVoice.language === 'string' && parsedVoice.language
              ? parsedVoice.language
              : DEFAULT_SETTINGS.voice.language,
          voiceURI: typeof parsedVoice.voiceURI === 'string' ? parsedVoice.voiceURI : '',
          rate: sanitizeNumber(parsedVoice.rate, 0.5, 2, DEFAULT_SETTINGS.voice.rate),
          pitch: sanitizeNumber(parsedVoice.pitch, 0.5, 2, DEFAULT_SETTINGS.voice.pitch ?? 1.0),
          volume: sanitizeNumber(parsedVoice.volume, 0, 1, DEFAULT_SETTINGS.voice.volume),
          autoSpeak:
            typeof parsedVoice.autoSpeak === 'boolean'
              ? parsedVoice.autoSpeak
              : DEFAULT_SETTINGS.voice.autoSpeak,
          engine: sanitizeEngine(parsedVoice.engine, parsed.settingsVersion),
        },
      };
    }
  } catch {
    // ignore invalid JSON
  }
  return DEFAULT_SETTINGS;
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings(prev => {
      const next: AppSettings = { ...prev, ...patch, settingsVersion: SETTINGS_VERSION };
      localStorage.setItem('voxera-settings', JSON.stringify(next));
      return next;
    });
  };

  const updateVoiceSettings = (patch: Partial<AppSettings['voice']>) => {
    setSettings(prev => {
      const next: AppSettings = {
        ...prev,
        settingsVersion: SETTINGS_VERSION,
        voice: {
          ...prev.voice,
          ...patch,
          engine: patch.engine ?? prev.voice.engine,
        },
      };
      localStorage.setItem('voxera-settings', JSON.stringify(next));
      return next;
    });
  };

  return { settings, updateSettings, updateVoiceSettings };
}
