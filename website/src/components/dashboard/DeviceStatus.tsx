import { Bluetooth, AlertCircle, Radio, Activity, Sliders, RotateCcw } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import type { DeviceStatus as DeviceStatusType } from '../../types';

interface DeviceStatusProps {
  status: DeviceStatusType;
  isBleSupported: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onClearSimulatedTelemetry?: () => void;
}

function FingerBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-xs font-mono text-muted-foreground">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300',
            value > 70 ? 'bg-primary' : value > 30 ? 'bg-primary/70' : 'bg-primary/40'
          )}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="tabular w-9 text-right text-xs text-muted-foreground">{value}%</span>
    </div>
  );
}

function IMUIndicator({ label, value, range = 90 }: { label: string; value: number; range?: number }) {
  const clamped = Math.max(-range, Math.min(range, value));
  const pct = ((clamped + range) / (range * 2)) * 100;
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-xs font-mono text-muted-foreground">{label}</span>
      <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div className="absolute left-1/2 h-full w-px -translate-x-px bg-border" />
        <div
          className="absolute top-0 h-full w-2 rounded-full bg-primary transition-all duration-300"
          style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
        />
      </div>
      <span className="tabular w-11 text-right text-xs text-muted-foreground">
        {value > 0 ? '+' : ''}{value}°
      </span>
    </div>
  );
}

export function DeviceStatusCard({
  status,
  isBleSupported,
  onConnect,
  onDisconnect,
  onClearSimulatedTelemetry,
}: DeviceStatusProps) {
  const isConnecting = status.connectionState === 'connecting';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bluetooth className="h-4 w-4 text-primary-text" />
          <h2 className="text-sm font-semibold text-foreground">
            {status.connected
              ? (status.deviceName ?? 'ESP32 WROOM-32 Glove')
              : 'Glove Hardware'}
          </h2>
        </div>

        {status.connected ? (
          <Badge variant="live">ESP32 BLE Live</Badge>
        ) : status.connectionState === 'error' ? (
          <Badge variant="destructive">Connection Error</Badge>
        ) : (
          <Badge variant="muted">Offline</Badge>
        )}
      </div>

      {status.connected ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-border bg-muted/35 p-2.5">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Radio className="h-3.5 w-3.5" />
                <span className="text-xs">Signal</span>
              </div>
              <p className="tabular mt-1 text-sm font-semibold">
                {status.signalStrength !== undefined ? `${status.signalStrength}%` : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/35 p-2.5">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Activity className="h-3.5 w-3.5" />
                <span className="text-xs">Sample Rate</span>
              </div>
              <p className="tabular mt-1 text-sm font-semibold">
                {status.packetRate !== undefined ? `${status.packetRate} Hz` : '—'}
              </p>
            </div>
          </div>

          {onDisconnect && (
            <Button variant="outline" size="touch" onClick={onDisconnect} className="w-full">
              Disconnect Glove
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-lg border border-dashed border-border bg-muted/35 p-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
              <p>
                No physical ESP32 glove connected. Direct Web Bluetooth (BLE) pairing and live telemetry are scheduled for <strong>Phase 3</strong>.
              </p>
              <p>
                Web Bluetooth:{' '}
                <span className="font-medium text-foreground">
                  {isBleSupported ? 'Supported in this browser' : 'Unsupported (use Chrome or Edge)'}
                </span>
              </p>
            </div>
          </div>

          {status.connectionError && (
            <div
              role="status"
              className="rounded-lg border border-urgent/30 bg-urgent/10 px-3 py-2 text-xs text-urgent-text"
            >
              {status.connectionError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="touch"
              disabled={!onConnect || isConnecting || !isBleSupported}
              onClick={onConnect}
              className="flex-1"
            >
              <Bluetooth className="h-4 w-4" />
              <span>
                {onConnect
                  ? isConnecting
                    ? 'Pairing Glove…'
                    : 'Connect ESP32 Glove'
                  : 'BLE Pairing (Phase 3)'}
              </span>
            </Button>
            <Button
              variant="muted"
              size="touch"
              disabled
              aria-label="Sensor calibration reserved for Phase 3"
            >
              <Sliders className="h-4 w-4" />
              <span>Calibrate</span>
            </Button>
          </div>
        </div>
      )}

      {/* Telemetry Preview */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">
            Flex &amp; MPU6050 Telemetry
          </span>
          <div className="flex items-center gap-1.5">
            {status.telemetrySource === 'device' ? (
              <Badge variant="live">ESP32 Live</Badge>
            ) : status.telemetrySource === 'simulated' ? (
              <>
                <Badge variant="simulated">Simulated Preview</Badge>
                {onClearSimulatedTelemetry && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearSimulatedTelemetry}
                    aria-label="Reset simulated telemetry preview"
                    className="h-7 px-2 text-xs text-muted-foreground"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </Button>
                )}
              </>
            ) : (
              <Badge variant="muted">No Hardware Signal</Badge>
            )}
          </div>
        </div>

        {status.fingerSensors || status.imu ? (
          <div className="space-y-3">
            {status.fingerSensors && (
              <div>
                <p className="mb-2 text-xs text-muted-foreground">
                  Flex Sensors (Simulated Bend %)
                </p>
                <div className="space-y-1.5">
                  <FingerBar label="Thumb" value={status.fingerSensors.thumb} />
                  <FingerBar label="Index" value={status.fingerSensors.index} />
                  <FingerBar label="Middle" value={status.fingerSensors.middle} />
                  <FingerBar label="Ring" value={status.fingerSensors.ring} />
                  <FingerBar label="Pinky" value={status.fingerSensors.pinky} />
                </div>
              </div>
            )}

            {status.imu && (
              <div>
                <p className="mb-2 text-xs text-muted-foreground">
                  MPU6050 Orientation (Simulated Angles)
                </p>
                <div className="space-y-1.5">
                  <IMUIndicator label="Pitch" value={status.imu.pitch} />
                  <IMUIndicator label="Roll" value={status.imu.roll} />
                  <IMUIndicator label="Yaw" value={status.imu.yaw} />
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
            No live sensor stream. Use Simulated Gestures to preview expected flex and MPU6050 readings.
          </p>
        )}
      </div>
    </div>
  );
}
