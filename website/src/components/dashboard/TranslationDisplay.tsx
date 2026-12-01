import { useState } from 'react';
import { Volume2, VolumeX, MicOff, Copy, Check, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';
import { cn } from '../../lib/utils';
import type { GestureReading } from '../../types';

interface TranslationDisplayProps {
  gesture: GestureReading | null;
  isSpeaking: boolean;
  isLoadingSpeech?: boolean;
  speechError?: string | null;
  onClearSpeechError?: () => void;
  speechSupported: boolean;
  showConfidence: boolean;
  onSpeak: () => void;
  onStop: () => void;
}

function SpeakingWaveform() {
  return (
    <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className="waveform-bar"
          style={{ animationDelay: `${(i - 1) * 0.08}s` }}
        />
      ))}
    </div>
  );
}

export function TranslationDisplay({
  gesture,
  isSpeaking,
  isLoadingSpeech = false,
  speechError,
  onClearSpeechError,
  speechSupported,
  showConfidence,
  onSpeak,
  onStop,
}: TranslationDisplayProps) {
  const [copied, setCopied] = useState(false);
  const hasGesture = gesture !== null;

  const handleCopy = async () => {
    if (!gesture) return;
    try {
      await navigator.clipboard.writeText(gesture.label);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      aria-label="Live translation output"
      className="rounded-lg border border-border bg-card shadow-xs overflow-hidden"
    >
      {/* Top meta bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="whitespace-nowrap text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
            Translation Output
          </span>
          {hasGesture && (
            <Badge variant={gesture.source === 'simulated' ? 'simulated' : 'live'}>
              {gesture.source === 'simulated' ? 'Simulated Data' : 'ESP32 Live'}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {hasGesture && (
            <Tooltip content={copied ? 'Copied' : 'Copy text'} side="bottom">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleCopy}
                aria-label="Copy translated text"
                className="text-muted-foreground hover:text-foreground"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
            </Tooltip>
          )}

          {hasGesture && speechSupported && (
            isLoadingSpeech ? (
              <div className="flex items-center gap-1.5 px-1.5 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span className="hidden sm:inline">Synthesizing…</span>
              </div>
            ) : isSpeaking ? (
              <div className="flex items-center gap-2">
                <SpeakingWaveform />
                <Tooltip content="Stop playback" side="bottom">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onStop}
                    aria-label="Stop speaking"
                    className="text-primary"
                  >
                    <VolumeX className="h-3.5 w-3.5" />
                  </Button>
                </Tooltip>
              </div>
            ) : (
              <Tooltip content="Speak aloud" side="bottom">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onSpeak}
                  aria-label="Speak translation"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </Button>
              </Tooltip>
            )
          )}

          {!speechSupported && (
            <span className="text-muted-foreground" title="Speech synthesis not supported in this browser">
              <MicOff className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>

      {/* Main text area */}
      <div className="px-5 py-8 md:py-11" aria-live="polite" aria-atomic="true">
        <p
          key={gesture?.id ?? 'empty'}
          className={cn(
            'font-semibold leading-none tracking-tight transition-all duration-200 break-words',
            hasGesture
              ? 'text-5xl sm:text-6xl md:text-7xl text-foreground animate-slide-up'
              : 'text-xl sm:text-2xl text-muted-foreground/75 font-normal'
          )}
        >
          {hasGesture ? gesture.label : 'Waiting for gesture…'}
        </p>

        {!hasGesture && (
          <p className="mt-2.5 text-sm text-muted-foreground">
            Trigger a simulated gesture below (or press keys 1–5) to preview live translation and voice output.
          </p>
        )}

        {hasGesture && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {showConfidence && (
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${Math.round(gesture.confidence * 100)}%` }}
                  />
                </div>
                <span className="tabular text-xs font-medium text-muted-foreground">
                  {Math.round(gesture.confidence * 100)}% confidence
                </span>
              </div>
            )}
            {gesture.latencyMs !== undefined && (
              <span className="tabular text-xs text-muted-foreground">
                {gesture.latencyMs}ms latency
              </span>
            )}
            <span className="tabular text-xs text-muted-foreground">
              {new Date(gesture.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          </div>
        )}

        {speechError && (
          <div
            role="status"
            className="mt-4 flex items-center justify-between gap-2 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning-foreground dark:text-warning"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{speechError}</span>
            </div>
            {onClearSpeechError && (
              <button
                type="button"
                onClick={onClearSpeechError}
                className="text-xs underline underline-offset-2 hover:opacity-80"
              >
                Dismiss
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
