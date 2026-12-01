import { useEffect } from 'react';
import { Zap } from 'lucide-react';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { DEMO_GESTURES } from '../../lib/constants';
import { cn } from '../../lib/utils';

interface DemoPanelProps {
  onSimulate: (label: string, confidence: number, latencyMs: number) => void;
  disabled?: boolean;
}

export function DemoPanel({ onSimulate, disabled }: DemoPanelProps) {
  // Register keyboard shortcuts 1–5
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < DEMO_GESTURES.length) {
        const g = DEMO_GESTURES[idx];
        onSimulate(g.label, g.confidence, g.latencyMs);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onSimulate]);

  return (
    <section
      aria-label="Demo gesture controls"
      className="rounded-lg border border-border bg-card shadow-xs"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <Zap className="h-3.5 w-3.5 text-warning" />
        <span className="text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
          Demo Gestures · Simulated Input
        </span>
        <span className="ml-auto hidden text-2xs text-muted-foreground sm:inline">
          Press keys 1–5
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 md:grid-cols-5">
        {DEMO_GESTURES.map(g => {
          const isUrgent = g.id === 'i-need-help';
          return (
            <Tooltip
              key={g.id}
              content={`${g.label} · ${Math.round(g.confidence * 100)}% simulated confidence · Key ${g.hotkey}`}
              side="top"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => onSimulate(g.label, g.confidence, g.latencyMs)}
                className={cn(
                  'relative h-auto min-h-[44px] flex-col gap-0.5 px-3 py-2.5 text-center font-medium',
                  isUrgent && 'border-destructive/30 hover:border-destructive/60 hover:bg-destructive/5'
                )}
                aria-label={`Simulate ${g.label} gesture`}
              >
                <kbd className="absolute right-1.5 top-1 text-[10px] font-mono text-muted-foreground/70">
                  {g.hotkey}
                </kbd>
                <span className={cn('text-xs leading-tight', isUrgent && 'text-destructive')}>
                  {g.label}
                </span>
              </Button>
            </Tooltip>
          );
        })}
      </div>
    </section>
  );
}
