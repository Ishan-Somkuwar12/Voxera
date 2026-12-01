import { Activity, Volume2, Bluetooth, Sliders } from 'lucide-react';
import { Badge } from '../ui/Badge';
import type { DeviceStatus, GestureReading, VoiceSettings } from '../../types';

interface DiagnosticsPanelProps {
  currentGesture: GestureReading | null;
  deviceStatus: DeviceStatus;
  voiceSettings: VoiceSettings;
  speechSupported: boolean;
  hasAnyVoices: boolean;
  matchingVoicesCount: number;
  isBleSupported: boolean;
}

export function DiagnosticsPanel({
  currentGesture,
  deviceStatus,
  voiceSettings,
  speechSupported,
  hasAnyVoices,
  matchingVoicesCount,
  isBleSupported,
}: DiagnosticsPanelProps) {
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
        <Badge variant="outline">Phase 2.5</Badge>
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
                    : currentGesture.source === 'simulated'
                      ? 'Simulated Preset (Mock)'
                      : 'Manual Phrase Input'}
                </span>
              </p>
              {currentGesture.source !== 'manual' && currentGesture.confidence !== undefined && (
                <p className="tabular text-muted-foreground">
                  {currentGesture.source === 'simulated' ? 'Mock Confidence: ' : 'Confidence: '}
                  <span className="font-medium text-foreground">
                    {Math.round(currentGesture.confidence * 100)}%
                  </span>
                </p>
              )}
              {currentGesture.source !== 'manual' && currentGesture.latencyMs !== undefined && (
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

        <div className="space-y-1 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Volume2 className="h-3.5 w-3.5" />
            <span>Speech Engine Status</span>
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="text-muted-foreground">
              Engine:{' '}
              <span className="font-medium text-foreground">
                {voiceSettings.engine === 'elevenlabs' ? 'ElevenLabs (Opt-in)' : 'Web Speech API'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Browser Support:{' '}
              <span className="font-medium text-foreground">
                {speechSupported ? 'Available' : 'Unavailable'}
              </span>
            </p>
            <p className="tabular text-muted-foreground">
              Voices ({voiceSettings.language}):{' '}
              <span className="font-medium text-foreground">
                {hasAnyVoices ? `${matchingVoicesCount} matching` : 'None detected'}
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-1 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Bluetooth className="h-3.5 w-3.5" />
            <span>Phase 3 BLE Readiness</span>
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="text-muted-foreground">
              Web Bluetooth:{' '}
              <span className="font-medium text-foreground">
                {isBleSupported ? 'Supported' : 'Unsupported in browser'}
              </span>
            </p>
            <p className="text-muted-foreground">
              Target MCU: <span className="font-medium text-foreground">ESP32 WROOM-32</span>
            </p>
            <p className="text-muted-foreground">
              State:{' '}
              <span className="font-medium capitalize text-foreground">
                {deviceStatus.connectionState}
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-1 rounded-lg border border-dashed border-border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Sliders className="h-3.5 w-3.5" />
            <span>Calibration (Phase 3)</span>
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="text-muted-foreground">
              Flex Min/Max Bounds:{' '}
              <span className="font-medium capitalize text-foreground">
                {deviceStatus.calibrationStatus}
              </span>
            </p>
            <p className="text-muted-foreground">
              Onboard Audio: <span className="font-medium text-foreground">DFPlayer Mini + Speaker</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
