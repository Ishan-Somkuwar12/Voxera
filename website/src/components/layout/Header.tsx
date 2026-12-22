import {
  Bluetooth,
  AlertTriangle,
  Moon,
  Sun,
  Sparkles,
  Loader2,
  SlidersHorizontal,
  MessageSquare,
  Hand,
  Activity,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { cn } from '../../lib/utils';
import type { DeviceStatus } from '../../types';

export type AppView = 'speak' | 'gestures' | 'diagnostics';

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
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  onOpenVoiceSettings: () => void;
  voiceRate?: number;
  voiceMuted?: boolean;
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

const NAV_ITEMS = [
  { id: 'speak', label: 'Speak', icon: MessageSquare },
  { id: 'gestures', label: 'Gestures', icon: Hand },
  { id: 'diagnostics', label: 'Diagnostics', icon: Activity },
] as const;

function ViewSwitcher({
  activeView,
  onViewChange,
  className,
}: {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  className?: string;
}) {
  return (
    <nav
      aria-label="Primary workspace navigation"
      role="tablist"
      className={cn(
        'inline-flex items-center rounded-lg border border-border bg-muted p-0.5',
        className
      )}
    >
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        const selected = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onViewChange(item.id)}
            className={cn(
              'inline-flex min-h-[44px] flex-1 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-md border px-2 py-2 text-xs font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out motion-safe:active:scale-[0.985] sm:gap-1.5 sm:px-3 lg:flex-none lg:px-3.5',
              selected
                ? 'border-border bg-card text-foreground shadow-xs'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon
              className={cn('h-3.5 w-3.5 shrink-0', selected && 'text-primary-text')}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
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
  activeView,
  onViewChange,
  onOpenVoiceSettings,
  voiceRate = 1,
  voiceMuted = false,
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

  const compactPillLabel = isConnected
    ? 'Connected'
    : isConnecting
      ? 'Pairing…'
      : deviceStatus.unexpectedDisconnect
        ? 'Lost Link'
        : hasError
          ? 'BLE Error'
          : !isBleSupported
            ? 'No BLE'
            : 'Connect';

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
    ? 'border-success/45 bg-success/10 text-success'
    : isConnecting
      ? 'border-info/45 bg-info/12 text-info-text'
      : hasError
        ? 'border-urgent/45 bg-urgent/10 text-urgent-text'
        : !isBleSupported
          ? 'border-warning/55 bg-warning/12 text-warning-foreground'
          : 'border-input bg-card text-foreground hover:border-primary/60 hover:bg-accent';

  const handleStatusClick = () => {
    if (!isConnected && !isConnecting && !hasError && isBleSupported && onConnect) {
      onConnect();
      return;
    }
    onViewChange('diagnostics');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex max-w-screen-xl flex-col gap-2 px-4 py-2 lg:h-16 lg:flex-row lg:items-center lg:justify-between lg:px-6 lg:py-0">
        <div className="flex items-center justify-between gap-2">
          {/* Compact consumer wordmark */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <VoxeraMark />
            </div>
            <div className="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-heading text-base font-bold tracking-tight text-foreground">
                Voxera
              </span>
              <span className="hidden text-xs font-medium text-muted-foreground min-[420px]:inline">
                SignSpeak
              </span>
            </div>
          </div>

          {/* Mobile & tablet status + theme controls */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            {!isConnected && demoEnabled && onToggleDemo && (
              <button
                type="button"
                onClick={onToggleDemo}
                aria-pressed={demoActive}
                aria-label={demoActive ? 'Stop Demo Mode' : 'Launch Demo Mode'}
                className={cn(
                  'inline-flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.985] sm:px-3',
                  demoActive
                    ? 'border-dashed border-info/55 bg-info/12 text-info-text'
                    : 'border-input bg-card text-foreground hover:border-primary/60 hover:bg-accent'
                )}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">{demoActive ? 'Demo On' : 'Demo'}</span>
                <span className="hidden sm:inline">{demoActive ? 'Demo Mode On' : 'Demo Mode'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={isConnecting}
              onClick={handleStatusClick}
              className={cn(
                'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.985] sm:px-3',
                pillTone
              )}
              aria-label={pillTooltip}
            >
              {hasError || !isBleSupported ? (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              ) : isConnecting ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 motion-safe:animate-spin" />
              ) : (
                <>
                  <span
                    className={cn(
                      'hidden h-2 w-2 shrink-0 rounded-full sm:inline-block',
                      isConnected ? 'bg-success' : 'bg-muted-foreground/65'
                    )}
                    aria-hidden="true"
                  />
                  <Bluetooth className="h-3.5 w-3.5 shrink-0" />
                </>
              )}
              <span className="sm:hidden">{compactPillLabel}</span>
              <span className="hidden sm:inline">{pillLabel}</span>
            </button>

            <Button
              variant="outline"
              size="md"
              onClick={onOpenVoiceSettings}
              aria-label="Open voice and speech settings"
              className="hidden sm:inline-flex shrink-0 px-3 text-xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{voiceMuted ? 'Muted' : `Voice ${voiceRate.toFixed(1)}×`}</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* Navigation row: 3 views on mobile beside Voice button, centered single bar on desktop */}
        <div className="flex items-center gap-1.5 lg:contents">
          <ViewSwitcher
            activeView={activeView}
            onViewChange={onViewChange}
            className="flex-1 lg:flex-initial"
          />

          <Button
            variant="outline"
            size="icon"
            onClick={onOpenVoiceSettings}
            aria-label="Open voice and speech settings"
            className="shrink-0 sm:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Desktop utility controls */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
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
                  'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.985]',
                  demoActive
                    ? 'border-dashed border-info/55 bg-info/12 text-info-text'
                    : 'border-input bg-card text-foreground hover:border-primary/60 hover:bg-accent'
                )}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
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
                'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.985]',
                pillTone
              )}
              aria-label={pillTooltip}
            >
              {hasError || !isBleSupported ? (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              ) : isConnecting ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 motion-safe:animate-spin" />
              ) : (
                <>
                  <span
                    className={cn(
                      'h-2 w-2 shrink-0 rounded-full',
                      isConnected ? 'bg-success' : 'bg-muted-foreground/65'
                    )}
                    aria-hidden="true"
                  />
                  <Bluetooth className="h-3.5 w-3.5 shrink-0" />
                </>
              )}
              <span>{pillLabel}</span>
            </button>
          </Tooltip>

          <Tooltip content="Voice language, speed, volume & workspace settings" side="bottom">
            <Button
              variant="outline"
              size="md"
              onClick={onOpenVoiceSettings}
              aria-label="Open voice and speech settings"
              className="px-3 text-xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{voiceMuted ? 'Voice (Muted)' : `Voice · ${voiceRate.toFixed(1)}×`}</span>
            </Button>
          </Tooltip>

          <Tooltip
            content={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            side="bottom"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
