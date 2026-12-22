export type DataSource = 'manual' | 'simulated' | 'ble-test' | 'device';

export type WorkspaceMode = 'communication' | 'diagnostics';

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

export type CalibrationStatus = 'uncalibrated' | 'calibrated';

export type HardwareSupportTier = 'primary-target' | 'experimental' | 'planned';

export type BleGestureKind = 'neutral' | 'gesture' | 'unknown';

export interface FingerSensors {
  thumb: number;
  index: number;
  middle: number;
  ring: number;
  pinky: number;
}

export interface BleMessageRecord {
  raw: string;
  receivedAt: Date;
  kind: 'connection-test' | 'gesture' | 'flex-telemetry' | 'malformed';
}

export interface BleGestureRecord {
  code: string;
  label: string;
  kind: BleGestureKind;
  receivedAt: Date;
}

export interface BlePacketLogEntry {
  id: string;
  timestamp: Date;
  transport: 'notify' | 'read';
  raw: string;
  summary: string;
  ok: boolean;
}

export interface GestureReading {
  id: string;
  label: string;
  confidence?: number;
  timestamp: Date;
  source: DataSource;
  latencyMs?: number;
  rawPayload?: string;
  shouldAutoSpeak?: boolean;
  gestureKind?: BleGestureKind;
}

export interface TranslationHistoryItem {
  id: string;
  text: string;
  confidence?: number;
  timestamp: Date;
  source: DataSource;
  latencyMs?: number;
  rawPayload?: string;
}

export interface DeviceStatus {
  connected: boolean;
  connectionState: ConnectionState;
  connectionError?: string | null;
  bleProtocolError?: string | null;
  unexpectedDisconnect?: boolean;
  canReconnect?: boolean;
  deviceName?: string;
  calibrationStatus: CalibrationStatus;
  telemetrySource: 'none' | 'simulated' | 'device';
  lastSeen?: Date;
  lastTelemetryAt?: Date;
  bleNotificationCount: number;
  lastBleMessage?: BleMessageRecord | null;
  lastGesturePacket?: BleGestureRecord | null;
  fingerSensors?: FingerSensors;
  rawFlexAdc?: FingerSensors;
  snappedFlexAdc?: FingerSensors;
}

export interface VoiceSettings {
  language: string;
  voiceURI?: string;
  rate: number;
  pitch?: number;
  volume: number;
  autoSpeak: boolean;
  engine: 'webspeech';
}

export type SpeechStatus =
  | 'idle'
  | 'starting'
  | 'speaking'
  | 'stopped'
  | 'completed'
  | 'error';

export interface SpeechAttempt {
  id: number;
  text: string;
  status: Exclude<SpeechStatus, 'idle'>;
  isPreview?: boolean;
  tagId?: string;
}

export type PhraseCategory = 'core' | 'needs' | 'urgent' | 'daily' | 'people';

export interface CustomPhrase {
  id: string;
  label: string;
  category: PhraseCategory;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalPhrasesState {
  version: number;
  customPhrases: CustomPhrase[];
  favouriteIds: string[];
}

export interface SpeechLogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface AppSettings {
  settingsVersion?: number;
  voice: VoiceSettings;
  showConfidence: boolean;
  demoMode: boolean;
  phraseBuilderMode: boolean;
  audioFeedback: boolean;
}
