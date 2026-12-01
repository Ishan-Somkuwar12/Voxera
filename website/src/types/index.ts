export type DataSource = 'manual' | 'simulated' | 'device';

export type WorkspaceMode = 'communication' | 'diagnostics';

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

export type CalibrationStatus = 'uncalibrated' | 'calibrated';

export type HardwareSupportTier = 'primary-target' | 'experimental' | 'planned';

export interface FingerSensors {
  thumb: number; // 0 - 100%
  index: number;
  middle: number;
  ring: number;
  pinky: number;
}

export interface IMUReading {
  pitch: number; // degrees
  roll: number;
  yaw: number;
}

export interface GestureReading {
  id: string;
  label: string;
  confidence?: number;
  timestamp: Date;
  source: DataSource;
  latencyMs?: number;
}

export interface TranslationHistoryItem {
  id: string;
  text: string;
  confidence?: number;
  timestamp: Date;
  source: DataSource;
  latencyMs?: number;
}

export interface DeviceStatus {
  connected: boolean;
  connectionState: ConnectionState;
  connectionError?: string | null;
  deviceName?: string;
  batteryLevel?: number;
  signalStrength?: number;
  packetRate?: number;
  calibrationStatus: CalibrationStatus;
  telemetrySource: 'none' | 'simulated' | 'device';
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
  showConfidence: boolean;
  demoMode: boolean;
  phraseBuilderMode: boolean;
  audioFeedback: boolean;
}
