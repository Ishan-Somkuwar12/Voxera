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
  Loader2,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { HandPostureSvg } from '../ui/HandPostureSvg';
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
    <div className="flex items-center gap-2.5">
      <span className="w-12 text-xs font-mono text-muted-foreground">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-border bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
      <span className="min-w-[68px] tabular text-right text-xs text-muted-foreground">
        {value}%
        {rawAdc !== undefined && (
          <span className="ml-1 font-mono text-xs text-foreground/85">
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
          <Bluetooth className="h-4 w-4 text-primary-text" aria-hidden="true" />
          <h2 className="font-heading text-base font-bold tracking-tight text-foreground">
            {status.connected ? (status.deviceName ?? BLE_DEVICE_NAME) : 'Glove Hardware'}
          </h2>
        </div>

        {status.connected ? (
          <Badge variant="live">
            <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
            <span>ESP32 BLE Connected</span>
          </Badge>
        ) : isConnecting ? (
          <Badge variant="bleTest">
            <Loader2 className="h-3 w-3 motion-safe:animate-spin" aria-hidden="true" />
            <span>Connecting…</span>
          </Badge>
        ) : status.connectionState === 'error' || status.unexpectedDisconnect ? (
          <Badge variant="destructive">
            {status.unexpectedDisconnect ? 'Connection Lost' : 'Connection Error'}
          </Badge>
        ) : demoActive ? (
          <Badge variant="simulated">Demo Mode</Badge>
        ) : !isBleSupported ? (
          <Badge variant="warning">BLE Unsupported</Badge>
        ) : (
          <Badge variant="muted">
            <span className="h-2 w-2 rounded-full bg-muted-foreground/65" aria-hidden="true" />
            <span>Disconnected</span>
          </Badge>
        )}
      </div>

      {/* Connection Progress Strip while pairing */}
      {isConnecting && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-1.5 rounded-md border border-info/45 bg-info/10 p-3 text-xs text-info-text"
        >
          <div className="flex items-center gap-2 font-medium">
            <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
            <span>Requesting BLE GATT service and Notify subscription…</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-info/20">
            <div className="h-full w-2/3 rounded-full bg-info motion-safe:animate-pulse" />
          </div>
        </div>
      )}

      {status.connected ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 border-y border-border/70 py-2.5">
            <div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-xs">BLE Link</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-foreground">GATT Notify Active</p>
            </div>
            <div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Activity className="h-3.5 w-3.5" aria-hidden="true" />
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
              className="flex items-start gap-2 rounded-md border border-urgent/45 bg-urgent/10 px-3 py-2 text-xs text-urgent-text"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{status.bleProtocolError}</span>
            </div>
          )}

          {onDisconnect && (
            <Button variant="outline" size="md" onClick={onDisconnect} className="w-full">
              Disconnect Glove
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {!isBleSupported ? (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-warning/55 bg-warning/12 p-3 text-xs leading-relaxed text-warning-foreground"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-1">
                <p className="font-medium">Web Bluetooth Unavailable</p>
                <p>
                  {bleSupportReason ??
                    'This browser cannot pair directly with ESP32 BLE. Use desktop Chrome or Microsoft Edge over HTTPS/localhost. Demo Mode and Quick Phrases remain active.'}
                </p>
              </div>
            </div>
          ) : !isConnecting && (
            <div className="flex items-start gap-2 rounded-md bg-muted/55 p-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-info-text" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Ready to pair with <strong className="text-foreground">{BLE_DEVICE_NAME}</strong> via Web Bluetooth (Read + Notify, UTF-8).
              </p>
            </div>
          )}

          {status.connectionError && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-md border border-urgent/45 bg-urgent/10 px-3 py-2 text-xs text-urgent-text"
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
                  size="md"
                  disabled={isConnecting || !isBleSupported}
                  onClick={onReconnect}
                  className="flex-1"
                >
                  <RefreshCw className={cn('h-4 w-4', isConnecting && 'animate-spin')} />
                  <span>{isConnecting ? 'Reconnecting…' : 'Reconnect Glove'}</span>
                </Button>
                <Button
                  variant="outline"
                  size="md"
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
                  size="md"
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
                    size="md"
                    onClick={onToggleDemo}
                    aria-label={demoActive ? 'Stop simulated Demo Mode' : 'Launch simulated Demo Mode'}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{demoActive ? 'Stop Demo' : 'Demo Mode'}</span>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="md"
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

      {/* Interactive 5-Finger Glove Visualization + Sensor Telemetry */}
      <div className="space-y-3 border-t border-border/70 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground">5-Finger Flex Telemetry</span>
          <div className="flex items-center gap-1.5">
            {isLiveTelemetry ? (
              <Badge variant="live">ESP32 Live</Badge>
            ) : status.telemetrySource === 'simulated' ? (
              <>
                <Badge variant="simulated">Simulated Preview</Badge>
                {onClearSimulatedTelemetry && (
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={onClearSimulatedTelemetry}
                    aria-label="Reset simulated telemetry preview"
                    className="px-2.5 text-xs text-muted-foreground"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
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

        {/* Live Hand Posture Diagram */}
        <div className="flex flex-col items-center rounded-md border border-border bg-muted/40 py-3">
          <HandPostureSvg
            fingerFlex={status.fingerSensors}
            size="md"
            active={Boolean(status.fingerSensors)}
            showLabels
          />
          <span className="mt-1.5 text-xs text-muted-foreground">
            {isLiveTelemetry
              ? 'Live ESP32 glove posture'
              : status.telemetrySource === 'simulated'
                ? 'Simulated glove preview (mock values)'
                : 'Resting reference silhouette'}
          </span>
        </div>

        {status.fingerSensors ? (
          <div>
            <p className="mb-2 text-xs text-muted-foreground">
              {isLiveTelemetry
                ? 'Calibrated Bend % · Raw 12-bit ADC'
                : 'Simulated Bend % (Demo Only)'}
            </p>
            <div className="space-y-2">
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
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-xs">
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
          <p className="rounded-md bg-muted/55 p-3 text-xs leading-relaxed text-muted-foreground">
            {status.connected
              ? 'Connected to Voxera-Glove. Waiting for live F: hex flex packets from ESP32.'
              : 'No live sensor stream. Connect Voxera-Glove or trigger Simulated Gestures to preview 5-finger flex readings.'}
          </p>
        )}
      </div>
    </div>
  );
}
