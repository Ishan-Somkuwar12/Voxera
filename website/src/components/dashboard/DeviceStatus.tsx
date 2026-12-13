import {
  Bluetooth,
  AlertCircle,
  AlertTriangle,
  Radio,
  Activity,
  Sliders,
  RotateCcw,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { BLE_DEVICE_NAME } from '../../services/ble';
import type { DeviceStatus as DeviceStatusType } from '../../types';

interface DeviceStatusProps {
  status: DeviceStatusType;
  isBleSupported: boolean;
  bleSupportReason?: string;
  demoActive?: boolean;
  onConnect?: () => void;
  onReconnect?: () => void;
  onDisconnect?: () => void;
  onToggleDemo?: () => void;
  onClearSimulatedTelemetry?: () => void;
}

function FingerBar({
  label,
  value,
  rawAdc,
}: {
  label: string;
  value: number;
  rawAdc?: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-11 text-xs font-mono text-muted-foreground">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-150',
            value > 70 ? 'bg-primary' : value > 30 ? 'bg-primary/70' : 'bg-primary/40'
          )}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="tabular text-right text-xs text-muted-foreground">
        {value}%
        {rawAdc !== undefined && (
          <span className="ml-1 font-mono text-[11px] text-foreground/80">
            ({rawAdc})
          </span>
        )}
      </span>
    </div>
  );
}

export function DeviceStatusCard({
  status,
  isBleSupported,
  bleSupportReason,
  demoActive = false,
  onConnect,
  onReconnect,
  onDisconnect,
  onToggleDemo,
  onClearSimulatedTelemetry,
}: DeviceStatusProps) {
  const isConnecting = status.connectionState === 'connecting';
  const showReconnectButton =
    Boolean(onReconnect) &&
    Boolean(status.canReconnect) &&
    (status.connectionState === 'error' || Boolean(status.unexpectedDisconnect));

  const isLiveTelemetry = status.telemetrySource === 'device' && Boolean(status.fingerSensors);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bluetooth className="h-4 w-4 text-primary-text" />
          <h2 className="text-sm font-semibold text-foreground">
            {status.connected ? (status.deviceName ?? BLE_DEVICE_NAME) : 'Glove Hardware'}
          </h2>
        </div>

        {status.connected ? (
          <Badge variant="live">ESP32 BLE Connected</Badge>
        ) : isConnecting ? (
          <Badge variant="bleTest">Connecting…</Badge>
        ) : status.connectionState === 'error' || status.unexpectedDisconnect ? (
          <Badge variant="destructive">
            {status.unexpectedDisconnect ? 'Connection Lost' : 'Connection Error'}
          </Badge>
        ) : demoActive ? (
          <Badge variant="simulated">Demo Mode</Badge>
        ) : !isBleSupported ? (
          <Badge variant="warning">BLE Unsupported</Badge>
        ) : (
          <Badge variant="muted">Disconnected</Badge>
        )}
      </div>

      {status.connected ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-border bg-muted/35 p-2.5">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Radio className="h-3.5 w-3.5" />
                <span className="text-xs">BLE Link</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-foreground">GATT Notify Active</p>
            </div>
            <div className="rounded-lg border border-border bg-muted/35 p-2.5">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Activity className="h-3.5 w-3.5" />
                <span className="text-xs">Last Gesture</span>
              </div>
              <p
                className="mt-1 truncate text-xs font-semibold text-foreground"
                title={
                  status.lastGesturePacket
                    ? `${status.lastGesturePacket.code}: ${status.lastGesturePacket.label}`
                    : status.lastBleMessage?.raw
                }
              >
                {status.lastGesturePacket
                  ? `${status.lastGesturePacket.code} · ${status.lastGesturePacket.label}`
                  : status.lastBleMessage
                    ? status.lastBleMessage.raw
                    : 'Awaiting packet…'}
              </p>
            </div>
          </div>

          {status.bleProtocolError && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-urgent/30 bg-urgent/10 px-3 py-2 text-xs text-urgent-text"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{status.bleProtocolError}</span>
            </div>
          )}

          {onDisconnect && (
            <Button variant="outline" size="touch" onClick={onDisconnect} className="w-full">
              Disconnect Glove
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {!isBleSupported ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-warning/35 bg-warning/10 p-3 text-xs leading-relaxed text-warning-foreground"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-1">
                <p className="font-medium">Web Bluetooth Unavailable</p>
                <p>
                  {bleSupportReason ??
                    'This browser cannot pair directly with ESP32 BLE. Use desktop Chrome or Microsoft Edge over HTTPS/localhost. Demo Mode and Manual Quick Phrases remain active.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-dashed border-border bg-muted/35 p-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Ready to pair with <strong className="text-foreground">{BLE_DEVICE_NAME}</strong> via Web Bluetooth (Read + Notify, UTF-8).
              </p>
            </div>
          )}

          {status.connectionError && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-urgent/30 bg-urgent/10 px-3 py-2 text-xs text-urgent-text"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="leading-relaxed">{status.connectionError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {showReconnectButton ? (
              <>
                <Button
                  variant="default"
                  size="touch"
                  disabled={isConnecting || !isBleSupported}
                  onClick={onReconnect}
                  className="flex-1"
                >
                  <RefreshCw className={cn('h-4 w-4', isConnecting && 'animate-spin')} />
                  <span>{isConnecting ? 'Reconnecting…' : 'Reconnect Glove'}</span>
                </Button>
                <Button
                  variant="outline"
                  size="touch"
                  disabled={!onConnect || isConnecting || !isBleSupported}
                  onClick={onConnect}
                >
                  <Bluetooth className="h-4 w-4" />
                  <span>Pair New</span>
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant={isBleSupported ? 'default' : 'outline'}
                  size="touch"
                  disabled={!onConnect || isConnecting || !isBleSupported}
                  onClick={onConnect}
                  className="flex-1"
                >
                  <Bluetooth className="h-4 w-4" />
                  <span>{isConnecting ? 'Pairing Glove…' : 'Connect Glove'}</span>
                </Button>
                {onToggleDemo ? (
                  <Button
                    variant={demoActive ? 'secondary' : 'outline'}
                    size="touch"
                    onClick={onToggleDemo}
                    aria-label={demoActive ? 'Stop simulated Demo Mode' : 'Launch simulated Demo Mode'}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{demoActive ? 'Stop Demo' : 'Demo Mode'}</span>
                  </Button>
                ) : (
                  <Button
                    variant="muted"
                    size="touch"
                    disabled
                    aria-label="Firmware calibration profile (±100 ADC tolerance)"
                  >
                    <Sliders className="h-4 w-4" />
                    <span>Calibrated</span>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Flex Sensor Telemetry */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">Flex Sensor Telemetry</span>
          <div className="flex items-center gap-1.5">
            {isLiveTelemetry ? (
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
              <Badge variant="muted">
                {status.connected ? 'Awaiting Flex Packet' : 'No Hardware Signal'}
              </Badge>
            )}
          </div>
        </div>

        {status.fingerSensors ? (
          <div>
            <p className="mb-2 text-xs text-muted-foreground">
              {isLiveTelemetry
                ? '5-Finger Flex Sensors (Calibrated Bend % · Raw 12-bit ADC)'
                : '5-Finger Flex Sensors (Simulated Bend %)'}
            </p>
            <div className="space-y-1.5">
              <FingerBar
                label="Thumb"
                value={status.fingerSensors.thumb}
                rawAdc={isLiveTelemetry ? status.rawFlexAdc?.thumb : undefined}
              />
              <FingerBar
                label="Index"
                value={status.fingerSensors.index}
                rawAdc={isLiveTelemetry ? status.rawFlexAdc?.index : undefined}
              />
              <FingerBar
                label="Middle"
                value={status.fingerSensors.middle}
                rawAdc={isLiveTelemetry ? status.rawFlexAdc?.middle : undefined}
              />
              <FingerBar
                label="Ring"
                value={status.fingerSensors.ring}
                rawAdc={isLiveTelemetry ? status.rawFlexAdc?.ring : undefined}
              />
              <FingerBar
                label="Little"
                value={status.fingerSensors.pinky}
                rawAdc={isLiveTelemetry ? status.rawFlexAdc?.pinky : undefined}
              />
            </div>
            {isLiveTelemetry && status.snappedFlexAdc && (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-border/70 bg-muted/40 px-2.5 py-1.5 text-[11px]">
                <span className="font-medium text-muted-foreground">Snapped (T/I/M/R/L)</span>
                <span className="font-mono text-foreground">
                  [{status.snappedFlexAdc.thumb}, {status.snappedFlexAdc.index},{' '}
                  {status.snappedFlexAdc.middle}, {status.snappedFlexAdc.ring},{' '}
                  {status.snappedFlexAdc.pinky}]
                </span>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-3 text-xs leading-relaxed text-muted-foreground">
            {status.connected
              ? 'Connected to Voxera-Glove. Waiting for live F: hex flex packets from ESP32.'
              : 'No live sensor stream. Connect Voxera-Glove or use Simulated Gestures to preview 5-finger flex readings.'}
          </p>
        )}
      </div>
    </div>
  );
}
