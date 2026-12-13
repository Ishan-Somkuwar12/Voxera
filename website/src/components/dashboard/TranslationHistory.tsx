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
    return <Bluetooth className="h-3.5 w-3.5 shrink-0 text-primary-text" aria-label="BLE connection test" />;
  }
  if (source === 'simulated') {
    return <FlaskConical className="h-3.5 w-3.5 shrink-0 text-warning-foreground" aria-label="Simulated" />;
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
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-medium text-muted-foreground">
          {history.length > 0
            ? `${history.length} recent ${history.length === 1 ? 'message' : 'messages'}`
            : 'No messages yet'}
        </span>
        {history.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            aria-label="Clear communication history"
            className="h-8 px-2 text-xs text-muted-foreground hover:text-urgent-text"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Spoken phrases and gestures appear here.
        </p>
      ) : (
        <ul className="max-h-56 space-y-0.5 overflow-y-auto scrollbar-thin pr-0.5">
          {history.map((item, idx) => (
            <li
              key={item.id}
              className={cn(
                'flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors',
                idx === 0 ? 'bg-accent/70' : 'hover:bg-muted/50'
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <SourceIcon source={item.source} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{item.text}</p>
                  <p className="text-[11px] text-muted-foreground">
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
                      size="icon-sm"
                      onClick={() => onReplay(item.text)}
                      aria-label={`Replay ${item.text}`}
                      className="min-h-[36px] min-w-[36px] text-muted-foreground hover:text-foreground"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
