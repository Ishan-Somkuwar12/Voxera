import { Bluetooth, AlertTriangle, Moon, Sun, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { cn } from '../../lib/utils';
import type { DeviceStatus, WorkspaceMode } from '../../types';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  deviceStatus: DeviceStatus;
  isBleSupported: boolean;
  bleSupportReason?: string;
  onConnect?: () => void;
  demoEnabled?: boolean;
  demoActive?: boolean;
  onToggleDemo?: () => void;
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
}

function VoxeraMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
      <path
        d="M6.5 14.5V9.5a1 1 0 0 1 2 0v3m0-4V6.5a1 1 0 0 1 2 0v6m0-4.5V5.5a1 1 0 0 1 2 0v7m0-4.5a1 1 0 0 1 2 0v6.2c0 3.2-2.2 5.3-5.2 5.3-2.5 0-4.5-1.5-5.3-4.1l-.9-2.8a1 1 0 0 1 1.8-.8l1.2 1.9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 8.5c1.1 1.1 1.1 3.9 0 5M20 6.5c1.9 2.2 1.9 6.8 0 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ModeSwitcher({
  mode,
  onModeChange,
  className,
}: {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label="Workspace mode"
      className={cn(
        'inline-flex items-center rounded-lg border border-border bg-muted p-0.5',
        className
      )}
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'communication'}
        onClick={() => onModeChange('communication')}
        className={cn(
          'inline-flex min-h-[34px] flex-1 md:flex-none shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3.5 py-1 text-xs font-medium transition-colors',
          mode === 'communication'
            ? 'bg-card text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        Communication
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'diagnostics'}
        onClick={() => onModeChange('diagnostics')}
        className={cn(
          'inline-flex min-h-[34px] flex-1 md:flex-none shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3.5 py-1 text-xs font-medium transition-colors',
          mode === 'diagnostics'
            ? 'bg-card text-foreground shadow-xs'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        Diagnostics
      </button>
    </div>
  );
}

export function Header({
  theme,
  onToggleTheme,
  deviceStatus,
  isBleSupported,
  bleSupportReason,
  onConnect,
  demoEnabled = true,
  demoActive = false,
  onToggleDemo,
  mode,
  onModeChange,
}: HeaderProps) {
  const isConnected = deviceStatus.connected;
  const isConnecting = deviceStatus.connectionState === 'connecting';
  const hasError =
    deviceStatus.connectionState === 'error' || Boolean(deviceStatus.unexpectedDisconnect);

  const pillLabel = isConnected
    ? 'Connected'
    : isConnecting
      ? 'Connecting…'
      : deviceStatus.unexpectedDisconnect
        ? 'Lost Link'
        : hasError
          ? 'BLE Error'
          : !isBleSupported
            ? 'BLE Unsupported'
            : 'Connect Glove';

  const pillTooltip = isConnected
    ? `${deviceStatus.deviceName ?? 'Voxera-Glove'} · Connected (open Diagnostics)`
    : isConnecting
      ? 'Pairing with Voxera-Glove over Web Bluetooth…'
      : hasError
        ? `${deviceStatus.connectionError ?? 'Bluetooth connection error'} — open Diagnostics`
        : !isBleSupported
          ? `${bleSupportReason ?? 'Web Bluetooth is unavailable in this browser'} — open Diagnostics`
          : 'Pair Voxera-Glove via Web Bluetooth';

  const pillTone = isConnected
    ? 'border-success/30 bg-success/10 text-success'
    : isConnecting
      ? 'border-primary/40 bg-accent text-primary-text'
      : hasError
        ? 'border-urgent/30 bg-urgent/10 text-urgent-text'
        : !isBleSupported
          ? 'border-warning/40 bg-warning/10 text-warning-foreground'
          : 'border-border bg-muted/40 text-foreground hover:border-primary/40 hover:bg-accent';

  const handleStatusClick = () => {
    if (!isConnected && !isConnecting && !hasError && isBleSupported && onConnect) {
      onConnect();
      return;
    }
    onModeChange('diagnostics');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex max-w-screen-xl flex-col gap-2 px-4 py-2 md:h-14 md:flex-row md:items-center md:justify-between md:px-6 md:py-0">
        <div className="flex items-center justify-between gap-3">
          {/* Compact consumer wordmark */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <VoxeraMark />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-sm font-bold tracking-tight text-foreground">
                Voxera
              </span>
              <span className="text-xs font-medium text-muted-foreground">SignSpeak</span>
            </div>
          </div>

          {/* Mobile status + theme controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            {!isConnected && demoEnabled && onToggleDemo && (
              <button
                type="button"
                onClick={onToggleDemo}
                aria-pressed={demoActive}
                aria-label={demoActive ? 'Stop Demo Mode' : 'Launch Demo Mode'}
                className={cn(
                  'inline-flex min-h-[36px] items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                  demoActive
                    ? 'border-warning/45 bg-warning/15 text-warning-foreground'
                    : 'border-border bg-muted/40 text-foreground hover:border-primary/40 hover:bg-accent'
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{demoActive ? 'Demo On' : 'Demo'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={isConnecting}
              onClick={handleStatusClick}
              className={cn(
                'inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                pillTone
              )}
              aria-label={pillTooltip}
            >
              {hasError || !isBleSupported ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <Bluetooth className="h-3.5 w-3.5" />
              )}
              <span>{pillLabel}</span>
            </button>

            <Button
              variant="ghost"
              size="icon-touch"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Mode Switcher */}
        <ModeSwitcher mode={mode} onModeChange={onModeChange} className="w-full md:w-auto" />

        {/* Desktop status + theme controls */}
        <div className="hidden items-center gap-2 md:flex">
          {!isConnected && demoEnabled && onToggleDemo && (
            <Tooltip
              content={
                demoActive
                  ? 'Demo Mode active — click to hide simulated glove controls'
                  : 'Launch Demo Mode to simulate glove gestures and test voice output'
              }
              side="bottom"
            >
              <button
                type="button"
                onClick={onToggleDemo}
                aria-pressed={demoActive}
                aria-label={demoActive ? 'Stop Demo Mode' : 'Launch Demo Mode'}
                className={cn(
                  'inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                  demoActive
                    ? 'border-warning/45 bg-warning/15 text-warning-foreground'
                    : 'border-border bg-muted/40 text-foreground hover:border-primary/40 hover:bg-accent'
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{demoActive ? 'Demo Mode On' : 'Demo Mode'}</span>
              </button>
            </Tooltip>
          )}

          <Tooltip content={pillTooltip} side="bottom">
            <button
              type="button"
              disabled={isConnecting}
              onClick={handleStatusClick}
              className={cn(
                'inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                pillTone
              )}
              aria-label={pillTooltip}
            >
              {hasError || !isBleSupported ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <Bluetooth className="h-3.5 w-3.5" />
              )}
              <span>{pillLabel}</span>
            </button>
          </Tooltip>

          <Tooltip
            content={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            side="bottom"
          >
            <Button
              variant="ghost"
              size="icon-touch"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
