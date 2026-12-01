import { useState } from 'react';
import type { AppSettings } from '../types';

const DEFAULT_SETTINGS: AppSettings = {
  voice: {
    language: 'en-US',
    voiceURI: '',
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    autoSpeak: true,
    engine: 'webspeech',
    elevenLabsApiKey: '',
    elevenLabsVoiceId: '21m00Tcm4TlvDq8ikWAM',
  },
  theme: 'light',
  showConfidence: true,
  demoMode: true,
  phraseBuilderMode: true,
  audioFeedback: true,
};

function loadSettings(): AppSettings {
  try {
    const stored = localStorage.getItem('voxera-settings') || localStorage.getItem('signspeak-settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        voice: {
          ...DEFAULT_SETTINGS.voice,
          ...(parsed.voice || {}),
        },
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...patch };
      localStorage.setItem('voxera-settings', JSON.stringify(next));
      return next;
    });
  };

  const updateVoiceSettings = (patch: Partial<AppSettings['voice']>) => {
    setSettings(prev => {
      const next = { ...prev, voice: { ...prev.voice, ...patch } };
      localStorage.setItem('voxera-settings', JSON.stringify(next));
      return next;
    });
  };

  return { settings, updateSettings, updateVoiceSettings };
}
