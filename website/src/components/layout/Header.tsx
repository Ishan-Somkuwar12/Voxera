import { Hand, Wifi, WifiOff, Moon, Sun, BatteryLow, BatteryMedium, BatteryFull } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';
import type { DeviceStatus } from '../../types';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  deviceStatus: DeviceStatus;
  demoMode: boolean;
}

function BatteryIcon({ level }: { level: number }) {
  if (level <= 20) return <BatteryLow className="h-3.5 w-3.5 text-destructive" />;
  if (level <= 60) return <BatteryMedium className="h-3.5 w-3.5 text-warning" />;
  return <BatteryFull className="h-3.5 w-3.5 text-success" />;
}

export function Header({ theme, onToggleTheme, deviceStatus, demoMode }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-screen-xl items-center justify-between px-4 md:px-6">
        {/* Wordmark */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
            <Hand className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tracking-tight text-foreground">Voxera</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">SignSpeak Glove</span>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {demoMode && (
            <Badge variant="simulated" className="hidden sm:inline-flex">
              Demo Mode
            </Badge>
          )}

          {/* Device connection pill */}
          <Tooltip
            content={
              deviceStatus.connected
                ? `${deviceStatus.deviceName ?? 'ESP32 Glove'} · ${deviceStatus.signalStrength ?? 0}% signal`
                : 'No ESP32 glove connected — Demo Mode active'
            }
            side="bottom"
          >
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                deviceStatus.connected
                  ? 'border-success/30 bg-success/10 text-success'
                  : 'border-border bg-muted/40 text-muted-foreground'
              }`}
            >
              {deviceStatus.connected ? (
                <>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  <Wifi className="h-3 w-3" />
                  <span className="hidden sm:inline">Connected</span>
                  {deviceStatus.batteryLevel !== undefined && (
                    <span className="flex items-center gap-0.5 tabular">
                      <BatteryIcon level={deviceStatus.batteryLevel} />
                      {deviceStatus.batteryLevel}%
                    </span>
                  )}
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span className="hidden sm:inline">No Device</span>
                </>
              )}
            </div>
          </Tooltip>

          {/* Theme toggle */}
          <Tooltip content={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} side="bottom">
            <Button variant="ghost" size="icon-sm" onClick={onToggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
