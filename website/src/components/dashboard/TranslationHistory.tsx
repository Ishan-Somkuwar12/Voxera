import { Trash2, Cpu, FlaskConical, Keyboard, Volume2, Bluetooth } from 'lucide-react';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { cn } from '../../lib/utils';
import type { TranslationHistoryItem } from '../../types';

interface TranslationHistoryProps {
  history: TranslationHistoryItem[];
  onClear: () => void;
  onReplay?: (text: string) => void;
  showConfidence: boolean;
}

function timeAgo(date: Date): string {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 5) return 'just now';
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function SourceIcon({ source }: { source: TranslationHistoryItem['source'] }) {
  if (source === 'device') {
    return <Cpu className="h-3.5 w-3.5 shrink-0 text-success" aria-label="Live device" />;
  }
  if (source === 'ble-test') {
    return <Bluetooth className="h-3.5 w-3.5 shrink-0 text-info-text" aria-label="BLE connection test" />;
  }
  if (source === 'simulated') {
    return <FlaskConical className="h-3.5 w-3.5 shrink-0 text-info-text" aria-label="Simulated" />;
  }
  return <Keyboard className="h-3.5 w-3.5 shrink-0 text-primary-text" aria-label="Manual" />;
}

export function TranslationHistory({
  history,
  onClear,
  onReplay,
  showConfidence,
}: TranslationHistoryProps) {
  return (
    <section
      aria-label="Recent communication history"
      className="rounded-lg border border-border bg-card p-4 shadow-xs"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="font-heading text-sm font-bold tracking-tight text-foreground">
            Recent Utterances
          </h2>
          <span className="text-xs text-muted-foreground tabular">
            {history.length > 0 ? `${history.length} saved` : 'Empty'}
          </span>
        </div>
        {history.length > 0 && (
          <Button
            variant="ghost"
            size="md"
            onClick={onClear}
            aria-label="Clear communication history"
            className="px-2.5 text-xs text-muted-foreground hover:text-urgent-text"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="py-5 text-center text-xs text-muted-foreground">
          Spoken phrases and recognized glove gestures appear here for 1-tap replay.
        </p>
      ) : (
        <ul className="max-h-60 space-y-1 overflow-y-auto scrollbar-thin pr-0.5">
          {history.map((item, idx) => (
            <li
              key={item.id}
              className={cn(
                'flex items-center justify-between gap-2 rounded-md px-2.5 py-2 transition-colors',
                idx === 0 ? 'bg-accent/70' : 'hover:bg-muted/50'
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <SourceIcon source={item.source} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{item.text}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.source === 'device'
                      ? 'Live'
                      : item.source === 'ble-test'
                        ? 'BLE Connection Test'
                        : item.source === 'simulated'
                          ? 'Simulated'
                          : 'Manual'}
                    {showConfidence &&
                      (item.source === 'device' || item.source === 'simulated') &&
                      item.confidence !== undefined &&
                      ` · ${Math.round(item.confidence * 100)}%${item.source === 'simulated' ? ' (mock)' : ''}`}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 tabular">
                <span className="text-xs text-muted-foreground">{timeAgo(item.timestamp)}</span>
                {onReplay && (
                  <Tooltip content={`Replay "${item.text}"`} side="left">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onReplay(item.text)}
                      aria-label={`Replay ${item.text}`}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
