import { Bluetooth, AlertCircle, Radio, Activity } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';
import type { DeviceStatus as DeviceStatusType } from '../../types';

interface DeviceStatusProps {
  status: DeviceStatusType;
}

function FingerBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-7 text-2xs font-mono text-muted-foreground">{label}</span>
      <div className="flex-1 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500',
            value > 70 ? 'bg-primary' : value > 30 ? 'bg-primary/65' : 'bg-primary/35'
          )}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="tabular w-8 text-right text-2xs text-muted-foreground">{value}%</span>
    </div>
  );
}

function IMUIndicator({ label, value, range = 90 }: { label: string; value: number; range?: number }) {
  const clamped = Math.max(-range, Math.min(range, value));
  const pct = ((clamped + range) / (range * 2)) * 100;
  return (
    <div className="flex items-center gap-2">
      <span className="w-9 text-2xs font-mono text-muted-foreground">{label}</span>
      <div className="relative flex-1 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="absolute left-1/2 h-full w-px -translate-x-px bg-border" />
        <div
          className="absolute top-0 h-full w-1.5 rounded-full bg-primary/75 transition-all duration-500"
          style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
        />
      </div>
      <span className="tabular w-10 text-right text-2xs text-muted-foreground">
        {value > 0 ? '+' : ''}{value}°
      </span>
    </div>
  );
}

export function DeviceStatusCard({ status }: DeviceStatusProps) {
  return (
    <div className="space-y-4">
      {/* Connection status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bluetooth className="h-3.5 w-3.5 text-primary" />
          <span className="text-sm font-medium">
            {status.connected ? (status.deviceName ?? 'ESP32 Glove') : 'No Device Connected'}
          </span>
        </div>
        {status.connected ? (
          <Badge variant="live">ESP32 Live</Badge>
        ) : (
          <Badge variant="muted">Offline</Badge>
        )}
      </div>

      {status.connected ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-md border border-border bg-muted/40 p-2.5">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Radio className="h-3 w-3" />
              <span className="text-2xs">Signal</span>
            </div>
            <p className="tabular mt-1 text-sm font-semibold">
              {status.signalStrength ?? 0}%
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/40 p-2.5">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Activity className="h-3 w-3" />
              <span className="text-2xs">Packet rate</span>
            </div>
            <p className="tabular mt-1 text-sm font-semibold">
              {status.packetRate ?? 0} Hz
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2 rounded-md border border-dashed border-border bg-muted/30 p-3">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            ESP32 glove offline. Use Demo Mode to preview translations; live telemetry via Firebase Realtime Database activates in Phase 2.
          </p>
        </div>
      )}

      {/* Sensor Telemetry (clearly badged Simulated when hardware is offline) */}
      {(status.fingerSensors || status.imu) && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
              Sensor Telemetry
            </span>
            <Badge variant={status.connected ? 'live' : 'simulated'}>
              {status.connected ? 'Live' : 'Simulated'}
            </Badge>
          </div>

          {status.fingerSensors && (
            <div>
              <p className="mb-2 text-2xs font-medium text-muted-foreground">
                Flex Sensors (Bend %)
              </p>
              <div className="space-y-1.5">
                <FingerBar label="Th" value={status.fingerSensors.thumb} />
                <FingerBar label="Idx" value={status.fingerSensors.index} />
                <FingerBar label="Mid" value={status.fingerSensors.middle} />
                <FingerBar label="Rng" value={status.fingerSensors.ring} />
                <FingerBar label="Pky" value={status.fingerSensors.pinky} />
              </div>
            </div>
          )}

          {status.imu && (
            <div>
              <p className="mb-2 text-2xs font-medium text-muted-foreground">
                6-Axis IMU Orientation
              </p>
              <div className="space-y-1.5">
                <IMUIndicator label="Pitch" value={status.imu.pitch} />
                <IMUIndicator label="Roll"  value={status.imu.roll}  />
                <IMUIndicator label="Yaw"   value={status.imu.yaw}   />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
