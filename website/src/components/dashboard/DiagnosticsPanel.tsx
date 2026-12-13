import { Activity, Volume2, Bluetooth, Sliders } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { resolveBestSpeechVoice } from '../../hooks/useSpeech';
import {
  BLE_CHARACTERISTIC_UUID,
  BLE_DEVICE_NAME,
  BLE_SERVICE_UUID,
  FLEX_CALIBRATION,
  SNAP_GESTURE_CONFIG,
} from '../../services/ble';
import type {
  BlePacketLogEntry,
  DeviceStatus,
  GestureReading,
  SpeechLogEntry,
  VoiceSettings,
} from '../../types';

interface DiagnosticsPanelProps {
  currentGesture: GestureReading | null;
  deviceStatus: DeviceStatus;
  blePacketLogs?: BlePacketLogEntry[];
  onClearBleLogs?: () => void;
  onReadBleNow?: () => void;
  voiceSettings: VoiceSettings;
  speechSupported: boolean;
  audioUnlocked?: boolean;
  availableVoices?: SpeechSynthesisVoice[];
  hasAnyVoices: boolean;
  matchingVoicesCount: number;
  speechError?: string | null;
  speechLogs?: SpeechLogEntry[];
  onClearSpeechLogs?: () => void;
  isBleSupported: boolean;
  bleSupportReason?: string;
}

export function DiagnosticsPanel({
  currentGesture,
  deviceStatus,
  blePacketLogs = [],
  onClearBleLogs,
  onReadBleNow,
  voiceSettings,
  speechSupported,
  audioUnlocked = false,
  availableVoices = [],
  hasAnyVoices,
  matchingVoicesCount,
  speechError,
  speechLogs = [],
  onClearSpeechLogs,
  isBleSupported,
  bleSupportReason,
}: DiagnosticsPanelProps) {
  const hasMetrics =
    currentGesture?.source === 'device' || currentGesture?.source === 'simulated';
  const resolvedVoice = resolveBestSpeechVoice(
    availableVoices,
    voiceSettings.language,
    voiceSettings.voiceURI
  );
  const volumePercent = Math.round(
    (Number.isFinite(voiceSettings.volume) ? voiceSettings.volume : 1) * 100
  );

  return (
    <section
      aria-label="Recognition and system diagnostics"
      className="rounded-xl border border-border bg-card p-4 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary-text" />
          <h2 className="text-sm font-semibold text-foreground">
            System &amp; Recognition Diagnostics
          </h2>
        </div>
        <Badge variant="outline">Phase 3 · BLE</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1 rounded-lg border border-border bg-muted/30 p-3">
          <p className="text-xs font-medium text-muted-foreground">Last Input Event</p>
          {currentGesture ? (
            <div className="space-y-0.5 text-xs">
              <p className="font-semibold text-foreground">{currentGesture.label}</p>
              <p className="text-muted-foreground">
                Source:{' '}
                <span className="font-medium text-foreground">
                  {currentGesture.source === 'device'
                    ? 'ESP32 Hardware'
                    : currentGesture.source === 'ble-test'
                      ? 'BLE Connection Test'
                      : currentGesture.source === 'simulated'
                        ? 'Simulated Preset (Mock)'
                        : 'Manual Phrase Input'}
                </span>
              </p>
              {currentGesture.rawPayload && (
                <p className="text-muted-foreground">
                  Payload:{' '}
                  <span className="font-mono font-medium text-foreground">
                    {currentGesture.rawPayload}
                  </span>
                </p>
              )}
              {hasMetrics && currentGesture.confidence !== undefined && (
                <p className="tabular text-muted-foreground">
                  {currentGesture.source === 'simulated' ? 'Mock Confidence: ' : 'Confidence: '}
                  <span className="font-medium text-foreground">
                    {Math.round(currentGesture.confidence * 100)}%
                  </span>
                </p>
              )}
              {hasMetrics && currentGesture.latencyMs !== undefined && (
                <p className="tabular text-muted-foreground">
                  {currentGesture.source === 'simulated' ? 'Mock Latency: ' : 'Latency: '}
                  <span className="font-medium text-foreground">{currentGesture.latencyMs}ms</span>
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No events recorded yet.</p>
          )}
        </div>

        <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Volume2 className="h-3.5 w-3.5" />
              <span>Speech Engine Status</span>
            </div>
            {speechLogs.length > 0 && onClearSpeechLogs && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearSpeechLogs}
                className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                Clear Log
              </Button>
            )}
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="text-muted-foreground">
              Engine:{' '}
              <span className="font-medium text-foreground">
                {voiceSettings.engine === 'hybrid'
                  ? 'Hybrid (Neural MP3 + Web Speech)'
                  : voiceSettings.engine === 'audio'
                    ? 'Built-in Neural MP3 Audio'
                    : 'Web Speech API (with MP3 fallback)'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Browser Support:{' '}
              <span className="font-medium text-foreground">
                {speechSupported ? 'Available' : 'Unavailable'}
              </span>
              {' · '}
              Autoplay:{' '}
              <span className="font-medium text-foreground">
                {audioUnlocked ? 'Unlocked' : 'Tap to unlock'}
              </span>
            </p>
            <p className="tabular text-muted-foreground">
              Voices ({voiceSettings.language}):{' '}
              <span className="font-medium text-foreground">
                {hasAnyVoices ? `${matchingVoicesCount} matching (${availableVoices.length} total)` : 'None detected'}
              </span>
            </p>
            <p className="truncate text-muted-foreground" title={resolvedVoice?.name ?? 'Browser Default'}>
              Active Voice:{' '}
              <span className="font-medium text-foreground">
                {resolvedVoice ? resolvedVoice.name : 'Browser Default Fallback'}
              </span>
            </p>
            <p className="tabular text-muted-foreground">
              Volume:{' '}
              <span
                className={
                  volumePercent === 0
                    ? 'font-semibold text-warning-foreground'
                    : 'font-medium text-foreground'
                }
              >
                {volumePercent}%{volumePercent === 0 ? ' (Muted)' : ''}
              </span>
              {' · '}
              Auto-speak:{' '}
              <span className="font-medium text-foreground">
                {voiceSettings.autoSpeak ? 'On' : 'Off'}
              </span>
            </p>
            {speechError && (
              <p className="pt-0.5 font-medium leading-snug text-urgent-text">
                Error: {speechError}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Bluetooth className="h-3.5 w-3.5" />
            <span>ESP32 BLE Protocol</span>
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="text-muted-foreground">
              Web Bluetooth:{' '}
              <span className="font-medium text-foreground">
                {isBleSupported ? 'Supported' : 'Unavailable in browser'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Device:{' '}
              <span className="font-mono font-medium text-foreground">
                {deviceStatus.deviceName ?? BLE_DEVICE_NAME}
              </span>
            </p>
            <p className="text-muted-foreground">
              State:{' '}
              <span className="font-medium capitalize text-foreground">
                {deviceStatus.connectionState}
                {deviceStatus.unexpectedDisconnect ? ' (unexpected drop)' : ''}
              </span>
            </p>
            <p className="tabular text-muted-foreground">
              Notify Packets:{' '}
              <span className="font-medium text-foreground">
                {deviceStatus.bleNotificationCount}
              </span>
            </p>
            <p className="text-muted-foreground">
              Service:{' '}
              <span className="break-all font-mono text-[11px] text-foreground">
                {BLE_SERVICE_UUID}
              </span>
            </p>
            <p className="text-muted-foreground">
              Characteristic:{' '}
              <span className="break-all font-mono text-[11px] text-foreground">
                {BLE_CHARACTERISTIC_UUID}
              </span>
            </p>
            <p className="text-muted-foreground">
              Last Gesture:{' '}
              <span className="font-mono font-medium text-foreground">
                {deviceStatus.lastGesturePacket
                  ? `${deviceStatus.lastGesturePacket.code} (${deviceStatus.lastGesturePacket.label})`
                  : 'None'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Last Raw ADC:{' '}
              <span className="font-mono font-medium text-foreground">
                {deviceStatus.rawFlexAdc
                  ? `[${deviceStatus.rawFlexAdc.thumb}, ${deviceStatus.rawFlexAdc.index}, ${deviceStatus.rawFlexAdc.middle}, ${deviceStatus.rawFlexAdc.ring}, ${deviceStatus.rawFlexAdc.pinky}]`
                  : 'None'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Snapped ADC:{' '}
              <span className="font-mono font-medium text-foreground">
                {deviceStatus.snappedFlexAdc
                  ? `[${deviceStatus.snappedFlexAdc.thumb}, ${deviceStatus.snappedFlexAdc.index}, ${deviceStatus.snappedFlexAdc.middle}, ${deviceStatus.snappedFlexAdc.ring}, ${deviceStatus.snappedFlexAdc.pinky}]`
                  : 'None'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Last UTF-8:{' '}
              <span className="font-mono font-medium text-foreground">
                {deviceStatus.lastBleMessage?.raw ?? 'None'}
              </span>
            </p>
            {deviceStatus.bleProtocolError && (
              <p className="pt-1 leading-snug text-urgent-text">
                {deviceStatus.bleProtocolError}
              </p>
            )}
            {!isBleSupported && bleSupportReason && (
              <p className="pt-1 leading-snug text-warning-foreground">{bleSupportReason}</p>
            )}
          </div>
        </div>

        <div className="space-y-1 rounded-lg border border-dashed border-border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Sliders className="h-3.5 w-3.5" />
            <span>Flex Calibration &amp; Audio</span>
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="text-muted-foreground">
              Sensors: <span className="font-medium text-foreground">5 Flex Sensors Only (T/I/M/R/L)</span>
            </p>
            <p className="text-muted-foreground">
              Calibration:{' '}
              <span className="font-medium capitalize text-foreground">
                {deviceStatus.calibrationStatus}
              </span>{' '}
              <span className="font-mono text-[11px] text-muted-foreground">
                (±{FLEX_CALIBRATION.tolerance} tol · {SNAP_GESTURE_CONFIG.stabilityCount}x stable)
              </span>
            </p>
            <p className="text-muted-foreground">
              Hardware Audio: <span className="font-medium text-foreground">DFPlayer Mini (Planned)</span>
            </p>
          </div>
        </div>
      </div>

      {(blePacketLogs.length > 0 || deviceStatus.connected) && (
        <div className="mt-3 rounded-lg border border-border bg-muted/20 p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              BLE Packet Log
            </p>
            <div className="flex items-center gap-1.5">
              {deviceStatus.connected && onReadBleNow && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onReadBleNow}
                  className="h-6 px-1.5 text-[11px] text-primary-text"
                >
                  Read Characteristic
                </Button>
              )}
              {blePacketLogs.length > 0 && onClearBleLogs && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearBleLogs}
                  className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
          {blePacketLogs.length === 0 ? (
            <p className="text-xs text-muted-foreground">Waiting for BLE notifications…</p>
          ) : (
            <ul className="max-h-32 space-y-1 overflow-y-auto scrollbar-thin font-mono text-[11px]">
              {blePacketLogs.map(entry => (
                <li
                  key={entry.id}
                  className={entry.ok ? 'text-muted-foreground' : 'text-urgent-text'}
                >
                  [{new Date(entry.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}] {entry.transport.toUpperCase()} {entry.raw} → {entry.summary}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {speechLogs.length > 0 && (
        <div className="mt-3 rounded-lg border border-border bg-muted/20 p-3">
          <p className="mb-1.5 text-xs font-medium text-muted-foreground">
            Speech Synthesis Log
          </p>
          <ul className="max-h-28 space-y-1 overflow-y-auto scrollbar-thin font-mono text-[11px]">
            {speechLogs.map(entry => (
              <li
                key={entry.id}
                className={
                  entry.level === 'error'
                    ? 'text-urgent-text'
                    : entry.level === 'warn'
                      ? 'text-warning-foreground'
                      : 'text-muted-foreground'
                }
              >
                [{new Date(entry.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}] {entry.level.toUpperCase()}: {entry.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
