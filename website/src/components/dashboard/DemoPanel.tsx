import { useEffect } from 'react';
import { FlaskConical } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';
import { DEMO_GESTURES } from '../../lib/constants';

interface DemoPanelProps {
  onSimulate: (label: string, confidence: number, latencyMs: number) => void;
  disabled?: boolean;
}

export function DemoPanel({ onSimulate, disabled }: DemoPanelProps) {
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
      className="rounded-xl border border-border bg-card p-4 shadow-xs"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-warning-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Simulated Gestures</h2>
          <Badge variant="simulated">Demo Only</Badge>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:inline">Keys 1–5</span>
      </div>

      <p className="mb-3 text-xs text-muted-foreground">
        Trigger simulated glove events and flex/IMU previews before Phase 3 BLE hardware is connected.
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
                size="touch"
                disabled={disabled}
                onClick={() =>
                  onSimulate(g.label, g.simulatedConfidence, g.simulatedLatencyMs)
                }
                className="relative h-auto min-h-[44px] flex-col gap-0.5 px-3 py-2 text-center font-medium"
                aria-label={`Simulate ${g.label} gesture`}
              >
                <kbd className="absolute right-1.5 top-1 text-[10px] font-mono text-muted-foreground">
                  {g.hotkey}
                </kbd>
                <span className="text-xs leading-tight">{g.label}</span>
              </Button>
            </Tooltip>
          );
        })}
      </div>
    </section>
  );
}
