import { useState } from 'react';
import { Activity, Volume2, Bluetooth, Sliders, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '../ui/Button';
import { resolveBestSpeechVoice } from '../../hooks/useSpeech';
import {
  BLE_CHARACTERISTIC_UUID,
  BLE_DEVICE_NAME,
  BLE_SERVICE_UUID,
  FLEX_CALIBRATION,
  SNAP_GESTURE_CONFIG,
} from '../../services/ble';
import { cn } from '../../lib/utils';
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
  onOpenVoiceSettings?: () => void;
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
  onOpenVoiceSettings,
  isBleSupported,
  bleSupportReason,
}: DiagnosticsPanelProps) {
  const [protocolOpen, setProtocolOpen] = useState(true);
  const [logsOpen, setLogsOpen] = useState(true);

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
      className="rounded-lg border border-border bg-card p-5 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary-text" aria-hidden="true" />
          <h2 className="font-heading text-base font-bold tracking-tight text-foreground">
            System &amp; Recognition Diagnostics
          </h2>
        </div>
        {onOpenVoiceSettings && (
          <Button
            variant="outline"
            size="md"
            onClick={onOpenVoiceSettings}
            className="px-3 text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Configure Voice</span>
          </Button>
        )}
      </div>

      {/* Primary Live State Summaries */}
      <div className="grid gap-5 border-t border-border/70 pt-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-foreground">Last Input Event</p>
          {currentGesture ? (
            <div className="space-y-1 text-xs">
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

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Volume2 className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <span>Speech Engine Status</span>
          </div>
          <div className="space-y-1 text-xs">
            <p className="text-muted-foreground">
              Engine:{' '}
              <span className="font-medium text-foreground">Web Speech API (Browser Native)</span>
            </p>
            <p className="text-muted-foreground">
              Support:{' '}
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
              Tuning:{' '}
              <span className="font-medium text-foreground">
                {voiceSettings.rate.toFixed(1)}× speed · {(voiceSettings.pitch ?? 1.0).toFixed(1)}× pitch
              </span>
              {' · '}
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
      </div>

      {/* Expandable BLE GATT & Calibration Specs */}
      <div className="mt-5 border-t border-border/70 pt-3">
        <button
          type="button"
          onClick={() => setProtocolOpen(o => !o)}
          aria-expanded={protocolOpen}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-1 text-left text-xs font-semibold text-foreground hover:text-primary-text"
        >
          <span className="inline-flex items-center gap-2">
            <Bluetooth className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
            <span>ESP32 BLE Protocol &amp; Calibration Reference</span>
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform duration-150 ease-out',
              protocolOpen && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {protocolOpen && (
          <div className="mt-2 grid gap-5 pb-1 sm:grid-cols-2 motion-safe:animate-panel-enter">
            <div className="space-y-1 text-xs">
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
                <span className="break-all font-mono text-xs text-foreground">
                  {BLE_SERVICE_UUID}
                </span>
              </p>
              <p className="text-muted-foreground">
                Characteristic:{' '}
                <span className="break-all font-mono text-xs text-foreground">
                  {BLE_CHARACTERISTIC_UUID}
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

            <div className="space-y-1 text-xs">
              <div className="mb-1 flex items-center gap-1.5 font-medium text-foreground">
                <Sliders className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Flex Calibration &amp; Telemetry Decode</span>
              </div>
              <p className="text-muted-foreground">
                Sensors: <span className="font-medium text-foreground">5 Flex Sensors Only (T/I/M/R/L)</span>
              </p>
              <p className="text-muted-foreground">
                Calibration:{' '}
                <span className="font-medium capitalize text-foreground">
                  {deviceStatus.calibrationStatus}
                </span>{' '}
                <span className="font-mono text-xs text-muted-foreground">
                  (±{FLEX_CALIBRATION.tolerance} tol · {SNAP_GESTURE_CONFIG.stabilityCount}x stable)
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
              <p className="text-muted-foreground">
                Hardware Audio: <span className="font-medium text-foreground">DFPlayer Mini (Planned)</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Live Packet & Speech Synthesis Logs */}
      {(blePacketLogs.length > 0 || deviceStatus.connected || speechLogs.length > 0) && (
        <div className="mt-4 border-t border-border/70 pt-3">
          <button
            type="button"
            onClick={() => setLogsOpen(o => !o)}
            aria-expanded={logsOpen}
            className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-md px-1 text-left text-xs font-semibold text-foreground hover:text-primary-text"
          >
            <span>
              Runtime Event Logs ({blePacketLogs.length + speechLogs.length})
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 text-muted-foreground transition-transform duration-150 ease-out',
                logsOpen && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </button>

          {logsOpen && (
            <div className="mt-2 space-y-4 motion-safe:animate-panel-enter">
              {(blePacketLogs.length > 0 || deviceStatus.connected) && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-muted-foreground">BLE Packet Log</p>
                    <div className="flex items-center gap-1.5">
                      {deviceStatus.connected && onReadBleNow && (
                        <Button
                          variant="ghost"
                          size="md"
                          onClick={onReadBleNow}
                          className="px-2.5 text-xs text-primary-text"
                        >
                          Read Characteristic
                        </Button>
                      )}
                      {blePacketLogs.length > 0 && onClearBleLogs && (
                        <Button
                          variant="ghost"
                          size="md"
                          onClick={onClearBleLogs}
                          className="px-2.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                  </div>
                  {blePacketLogs.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Waiting for BLE notifications…</p>
                  ) : (
                    <ul className="max-h-36 space-y-1 overflow-y-auto scrollbar-thin rounded-md bg-muted/50 p-3 font-mono text-xs leading-relaxed">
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
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-muted-foreground">Speech Synthesis Log</p>
                    {onClearSpeechLogs && (
                      <Button
                        variant="ghost"
                        size="md"
                        onClick={onClearSpeechLogs}
                        className="px-2.5 text-xs text-muted-foreground hover:text-foreground"
                      >
                        Clear Log
                      </Button>
                    )}
                  </div>
                  <ul className="max-h-32 space-y-1 overflow-y-auto scrollbar-thin rounded-md bg-muted/50 p-3 font-mono text-xs leading-relaxed">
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
            </div>
          )}
        </div>
      )}
    </section>
  );
}
