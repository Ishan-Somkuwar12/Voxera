import { Trash2, Cpu, Zap, Clock, Volume2 } from 'lucide-react';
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

export function TranslationHistory({
  history,
  onClear,
  onReplay,
  showConfidence,
}: TranslationHistoryProps) {
  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between px-1 py-0.5">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span className="text-xs font-medium">
            {history.length > 0
              ? `${history.length} translation${history.length !== 1 ? 's' : ''}`
              : 'No translations yet'}
          </span>
        </div>
        {history.length > 0 && (
          <Tooltip content="Clear history" side="left">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClear}
              aria-label="Clear history"
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </Tooltip>
        )}
      </div>

      {/* List */}
      {history.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground/75">
          Translated signs and timestamps will appear here.
        </p>
      ) : (
        <ul className="max-h-72 space-y-0.5 overflow-y-auto scrollbar-thin pr-0.5">
          {history.map((item, idx) => (
            <li
              key={item.id}
              className={cn(
                'group flex items-center justify-between gap-2 rounded-md px-2.5 py-2 transition-colors',
                idx === 0
                  ? 'bg-primary/5 dark:bg-primary/10'
                  : 'hover:bg-muted/50'
              )}
            >
              {/* Source icon + text */}
              <div className="flex items-center gap-2 min-w-0">
                {item.source === 'simulated' ? (
                  <Zap className="h-3 w-3 shrink-0 text-warning" aria-label="Simulated" />
                ) : (
                  <Cpu className="h-3 w-3 shrink-0 text-success" aria-label="Live device" />
                )}
                <span className="truncate text-sm font-medium">{item.text}</span>
              </div>

              {/* Meta + Replay */}
              <div className="flex shrink-0 items-center gap-1.5 tabular">
                {showConfidence && (
                  <span className="text-xs text-muted-foreground">
                    {Math.round(item.confidence * 100)}%
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {timeAgo(item.timestamp)}
                </span>
                {onReplay && (
                  <Tooltip content={`Speak "${item.text}"`} side="left">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onReplay(item.text)}
                      aria-label={`Speak ${item.text}`}
                      className="h-6 w-6 text-muted-foreground opacity-75 hover:opacity-100 hover:text-foreground"
                    >
                      <Volume2 className="h-3 w-3" />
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
