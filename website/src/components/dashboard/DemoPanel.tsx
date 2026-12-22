import { useEffect } from 'react';
import { FlaskConical, Play, Square, Sparkles, Radio } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';
import { BLE_DEMO_GESTURES, DEMO_GESTURES } from '../../lib/constants';

interface DemoPanelProps {
  onSimulate: (label: string, confidence: number, latencyMs: number) => void;
  disabled?: boolean;
  demoActive?: boolean;
  isAutoPlaying?: boolean;
  onStartDemo?: () => void;
  onStopDemo?: () => void;
  onToggleAutoPlay?: () => void;
  compact?: boolean;
}

export function DemoPanel({
  onSimulate,
  disabled,
  demoActive = false,
  isAutoPlaying = false,
  onStartDemo,
  onStopDemo,
  onToggleAutoPlay,
  compact = false,
}: DemoPanelProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < DEMO_GESTURES.length) {
        const g = DEMO_GESTURES[idx];
        onSimulate(g.label, g.simulatedConfidence, g.simulatedLatencyMs);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onSimulate]);

  return (
    <section
      aria-label="Simulated gesture controls"
      className="rounded-lg border border-border bg-card p-4 shadow-xs motion-safe:animate-panel-enter"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-info-text" />
          <h2 className="font-heading text-base font-bold tracking-tight text-foreground">
            Demo Mode · Simulated Gestures
          </h2>
          <Badge variant="simulated">{demoActive ? 'Demo Active' : 'Demo Only'}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onToggleAutoPlay && (
            <Button
              type="button"
              variant={isAutoPlaying ? 'outline' : 'secondary'}
              size="md"
              disabled={disabled}
              onClick={onToggleAutoPlay}
              className={
                isAutoPlaying
                  ? 'border-dashed border-info/55 bg-info/12 px-3 text-xs text-info-text'
                  : 'px-3 text-xs'
              }
            >
              {isAutoPlaying ? (
                <>
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop Auto Loop</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Start Auto Loop</span>
                </>
              )}
            </Button>
          )}

          {onStartDemo && onStopDemo && (
            <Button
              type="button"
              variant={demoActive ? 'ghost' : 'default'}
              size="md"
              disabled={disabled}
              onClick={demoActive ? onStopDemo : onStartDemo}
              className="px-3 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{demoActive ? 'Stop Demo' : 'Launch Demo'}</span>
            </Button>
          )}

          <span className="hidden text-xs text-muted-foreground sm:inline">Keys 1–5</span>
        </div>
      </div>

      <p className="mb-3 text-xs text-muted-foreground">
        Trigger simulated glove events, 5-finger flex previews, and automatic voice output without ESP32 hardware.
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {DEMO_GESTURES.map(g => {
          const isUrgent = g.id === 'i-need-help';
          return (
            <Tooltip
              key={g.id}
              content={`Simulate "${g.label}" (mock: ${Math.round(g.simulatedConfidence * 100)}%, ${g.simulatedLatencyMs}ms) · Key ${g.hotkey}`}
              side="top"
            >
              <Button
                variant={isUrgent ? 'urgent-outline' : 'outline'}
                size="md"
                disabled={disabled}
                onClick={() =>
                  onSimulate(g.label, g.simulatedConfidence, g.simulatedLatencyMs)
                }
                className="relative h-auto min-h-[44px] flex-col gap-0.5 px-3 py-2 text-center font-medium"
                aria-label={`Simulate ${g.label} gesture`}
              >
                <kbd className="self-end text-xs font-mono leading-none text-muted-foreground">
                  {g.hotkey}
                </kbd>
                <span className="text-xs leading-tight">{g.label}</span>
              </Button>
            </Tooltip>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-3 border-t border-border/70 pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Radio className="h-3.5 w-3.5 text-primary-text" />
              <span>ESP32 Firmware Gesture Set (Simulated G:1–G:5)</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
            {BLE_DEMO_GESTURES.map(g => (
              <Tooltip
                key={g.code}
                content={`Simulate firmware ${g.code} (${g.note}) -> speaks "${g.label}"`}
                side="top"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  disabled={disabled}
                  onClick={() => onSimulate(g.label, 0.97, 22)}
                  className="h-auto min-h-[44px] flex-col gap-0.5 px-2.5 py-2 text-center"
                >
                  <span className="font-mono text-xs text-primary-text">{g.code}</span>
                  <span className="text-xs font-medium leading-tight">{g.label}</span>
                </Button>
              </Tooltip>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
