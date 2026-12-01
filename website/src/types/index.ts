export type DataSource = 'simulated' | 'device';

export interface FingerSensors {
  thumb: number;   // 0 - 100%
  index: number;
  middle: number;
  ring: number;
  pinky: number;
}

export interface IMUReading {
  pitch: number;   // degrees
  roll: number;
  yaw: number;
}

export interface GestureReading {
  id: string;
  label: string;
  confidence: number;
  timestamp: Date;
  source: DataSource;
  latencyMs?: number;
}

export interface TranslationHistoryItem {
  id: string;
  text: string;
  confidence: number;
  timestamp: Date;
  source: DataSource;
  latencyMs?: number;
}

export interface DeviceStatus {
  connected: boolean;
  deviceName?: string;
  batteryLevel?: number;
  signalStrength?: number; // RSSI in % or dBm
  packetRate?: number;     // Hz
  lastSeen?: Date;
  fingerSensors?: FingerSensors;
  imu?: IMUReading;
}

export interface VoiceSettings {
  language: string;
  voiceURI?: string;
  rate: number;
  pitch?: number;
  volume: number;
  autoSpeak: boolean;
  engine: 'webspeech' | 'elevenlabs';
  elevenLabsApiKey?: string;
  elevenLabsVoiceId?: string;
}

export interface AppSettings {
  voice: VoiceSettings;
  theme: 'light' | 'dark';
  showConfidence: boolean;
  demoMode: boolean;
  phraseBuilderMode: boolean;
  audioFeedback: boolean;
}
