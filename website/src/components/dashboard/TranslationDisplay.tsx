import { useEffect, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  VolumeX,
  MicOff,
  Copy,
  Check,
  Loader2,
  AlertTriangle,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';
import type { GestureReading } from '../../types';

interface TranslationDisplayProps {
  gesture: GestureReading | null;
  isSpeaking: boolean;
  isLoadingSpeech?: boolean;
  lastSpokenText?: string | null;
  speechError?: string | null;
  onClearSpeechError?: () => void;
  speechSupported: boolean;
  showConfidence: boolean;
  onSpeak: () => void;
  onStop: () => void;
  compact?: boolean;
}

function SpeakingWaveform() {
  return (
    <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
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

function SourceBadge({ gesture }: { gesture: GestureReading }) {
  if (gesture.source === 'device') {
    if (gesture.gestureKind === 'neutral') {
      return <Badge variant="muted">Neutral · {gesture.rawPayload ?? 'G:0'}</Badge>;
    }
    if (gesture.gestureKind === 'unknown') {
      return <Badge variant="warning">Unrecognized · {gesture.rawPayload ?? 'G:X'}</Badge>;
    }
    return <Badge variant="live">ESP32 Live</Badge>;
  }
  if (gesture.source === 'ble-test') {
    return <Badge variant="bleTest">BLE Connection Test</Badge>;
  }
  if (gesture.source === 'simulated') {
    return <Badge variant="simulated">Simulated</Badge>;
  }
  return <Badge variant="manual">Manual</Badge>;
}

export function TranslationDisplay({
  gesture,
  isSpeaking,
  isLoadingSpeech = false,
  lastSpokenText = null,
  speechError,
  onClearSpeechError,
  speechSupported,
  showConfidence,
  onSpeak,
  onStop,
  compact = false,
}: TranslationDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [localSpokenId, setLocalSpokenId] = useState<string | null>(null);
  const hasGesture = gesture !== null;

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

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

  const handleSpeakClick = () => {
    if (gesture) {
      setLocalSpokenId(gesture.id);
    }
    onSpeak();
  };

  const hasSpokenCurrent = Boolean(
    hasGesture && (lastSpokenText === gesture.label || localSpokenId === gesture.id)
  );

  const actionControls = (
    <div className="flex flex-wrap items-center gap-2">
      {speechSupported && (
        isLoadingSpeech ? (
          <div className="inline-flex min-h-[44px] items-center gap-2 rounded border border-border px-3.5 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary-text" />
            <span>Speaking…</span>
          </div>
        ) : isSpeaking ? (
          <Button
            variant="outline"
            size="touch"
            onClick={onStop}
            aria-label="Stop speech output"
            className="border-primary/40 text-primary-text"
          >
            <SpeakingWaveform />
            <VolumeX className="h-4 w-4" />
            <span>Stop</span>
          </Button>
        ) : (
          <Button
            variant="default"
            size="touch"
            onClick={handleSpeakClick}
            disabled={!hasGesture}
            aria-label={hasSpokenCurrent ? 'Replay phrase aloud' : 'Speak phrase aloud'}
          >
            {hasSpokenCurrent ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
            <span>{hasSpokenCurrent ? 'Replay' : 'Speak'}</span>
          </Button>
        )
      )}

      <Button
        variant="outline"
        size="touch"
        onClick={handleCopy}
        disabled={!hasGesture}
        aria-label="Copy translated text"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-success" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            <span>Copy</span>
          </>
        )}
      </Button>

      {!compact && (
        <Button
          variant="ghost"
          size="touch"
          onClick={() => setIsFullscreen(true)}
          aria-label="Open full-screen translation display"
          className="text-muted-foreground hover:text-foreground"
        >
          <Maximize2 className="h-4 w-4" />
          <span className="hidden sm:inline">Full Screen</span>
        </Button>
      )}

      {!speechSupported && (
        <span
          className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs text-muted-foreground"
          title="Web Speech API is not supported in this browser"
        >
          <MicOff className="h-4 w-4" />
          <span>Voice unavailable</span>
        </span>
      )}
    </div>
  );

  return (
    <>
      <section
        aria-label="Translated message"
        className="rounded-xl border border-border bg-card shadow-xs"
      >
        <div className={cn(compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6')}>
          {/* Compact inline status row — no heavy header divider */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Current message
              </span>
              {hasGesture && <SourceBadge gesture={gesture} />}
            </div>

            {hasGesture && (
              <span className="tabular text-xs text-muted-foreground">
                {new Date(gesture.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            )}
          </div>

          {/* Primary Translation Output */}
          <div aria-live="polite" aria-atomic="true">
            <p
              key={gesture?.id ?? 'empty'}
              className={cn(
                'font-heading font-bold leading-tight tracking-tight break-words',
                hasGesture
                  ? compact
                    ? 'text-3xl sm:text-4xl text-foreground animate-slide-up'
                    : 'text-4xl sm:text-5xl lg:text-6xl text-foreground animate-slide-up'
                  : 'text-xl sm:text-2xl font-semibold text-muted-foreground'
              )}
            >
              {hasGesture ? gesture.label : 'Ready to speak'}
            </p>

            {!hasGesture && (
              <p className="mt-1.5 text-sm text-muted-foreground">
                Choose a quick phrase or type your own message to display and speak it aloud.
              </p>
            )}

            {/* BLE connection-test notice, live device metrics, or simulated mock note */}
            {hasGesture && gesture.source === 'ble-test' && (
              <p className="mt-2.5 text-xs text-muted-foreground">
                BLE connection verified ({gesture.rawPayload ?? 'TEST:HELLO'}). Diagnostic handshake only — not a recognized physical gesture.
              </p>
            )}

            {hasGesture && gesture.source === 'device' && gesture.gestureKind === 'neutral' && (
              <p className="mt-2.5 text-xs text-muted-foreground">
                Neutral hand position ({gesture.rawPayload ?? 'G:0'}) — duplicate protection reset; auto-speak skipped.
              </p>
            )}

            {hasGesture && gesture.source === 'device' && gesture.gestureKind === 'unknown' && (
              <p className="mt-2.5 text-xs text-muted-foreground">
                Posture outside calibrated thresholds ({gesture.rawPayload ?? 'G:X'}) — speech suppressed until a valid gesture is recognized.
              </p>
            )}

            {hasGesture && gesture.source === 'device' && gesture.gestureKind !== 'neutral' && gesture.gestureKind !== 'unknown' && gesture.rawPayload && (
              <p className="mt-2.5 text-xs text-muted-foreground">
                ESP32 recognized gesture ({gesture.rawPayload}).
              </p>
            )}

            {hasGesture && gesture.source === 'device' && showConfidence && gesture.confidence !== undefined && (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular">
                <span>{Math.round(gesture.confidence * 100)}% confidence</span>
                {gesture.latencyMs !== undefined && <span>{gesture.latencyMs}ms</span>}
              </div>
            )}

            {hasGesture && gesture.source === 'simulated' && showConfidence && gesture.confidence !== undefined && (
              <p className="mt-2.5 text-xs text-muted-foreground tabular">
                Simulated sample (mock: {Math.round(gesture.confidence * 100)}%
                {gesture.latencyMs !== undefined ? `, ${gesture.latencyMs}ms` : ''})
              </p>
            )}
          </div>

          {/* Primary Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            {actionControls}
          </div>

          {speechError && (
            <div
              role="status"
              className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-warning/35 bg-warning/10 px-3 py-2 text-xs text-warning-foreground"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="leading-relaxed">{speechError}</span>
              </div>
              {onClearSpeechError && (
                <button
                  type="button"
                  onClick={onClearSpeechError}
                  className="shrink-0 font-medium underline underline-offset-2 hover:opacity-80"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Accessible Full-Screen Display */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen translation display"
          className="!mt-0 fixed inset-0 z-50 flex flex-col justify-between bg-background p-6 md:p-10"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="font-heading text-sm font-bold text-foreground">
                Voxera SignSpeak
              </span>
              {hasGesture && <SourceBadge gesture={gesture} />}
            </div>
            <Button
              variant="outline"
              size="touch"
              onClick={() => setIsFullscreen(false)}
              aria-label="Exit full-screen display"
            >
              <Minimize2 className="h-4 w-4" />
              <span>Exit Full Screen</span>
            </Button>
          </div>

          <div className="my-auto py-8 text-center" aria-live="polite" aria-atomic="true">
            <p
              className={cn(
                'mx-auto max-w-5xl font-heading font-extrabold leading-tight tracking-tight break-words',
                hasGesture
                  ? 'text-5xl sm:text-7xl md:text-8xl text-foreground'
                  : 'text-3xl sm:text-4xl font-semibold text-muted-foreground'
              )}
            >
              {hasGesture ? gesture.label : 'Ready to speak'}
            </p>
            {speechError && (
              <p role="status" className="mx-auto mt-6 max-w-2xl text-sm text-warning-foreground">
                {speechError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-6">
            {speechSupported && (
              isSpeaking ? (
                <Button variant="outline" size="xl" onClick={onStop} className="min-w-[140px] border-primary/40 text-primary-text">
                  <VolumeX className="h-5 w-5" />
                  <span>Stop</span>
                </Button>
              ) : (
                <Button variant="default" size="xl" onClick={handleSpeakClick} disabled={!hasGesture} className="min-w-[140px]">
                  {hasSpokenCurrent ? <RotateCcw className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  <span>{hasSpokenCurrent ? 'Replay' : 'Speak'}</span>
                </Button>
              )
            )}
            <Button variant="outline" size="xl" onClick={handleCopy} disabled={!hasGesture} className="min-w-[140px]">
              {copied ? <Check className="h-5 w-5 text-success" /> : <Copy className="h-5 w-5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
