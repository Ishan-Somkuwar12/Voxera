import { useEffect, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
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
  Bluetooth,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';
import type { GestureReading, SpeechAttempt, SpeechStatus } from '../../types';

interface TranslationDisplayProps {
  gesture: GestureReading | null;
  speechStatus?: SpeechStatus;
  isSpeaking: boolean;
  isLoadingSpeech?: boolean;
  lastSpokenAttempt?: SpeechAttempt | null;
  lastConfirmedAttempt?: SpeechAttempt | null;
  lastSpokenText?: string | null;
  speechError?: string | null;
  onClearSpeechError?: () => void;
  speechSupported: boolean;
  showConfidence: boolean;
  deviceConnected?: boolean;
  voiceSummary?: string;
  onOpenVoiceSettings?: () => void;
  onSpeak: () => void;
  onStop: () => void;
  compact?: boolean;
}

const WAVEFORM_BARS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function SpeakingWaveform({ active }: { active: boolean }) {
  return (
    <span className="inline-flex h-5 items-center gap-0.5" aria-hidden="true">
      {WAVEFORM_BARS.map(i => (
        <span
          key={i}
          className={cn('waveform-bar', active && 'is-speaking')}
        />
      ))}
    </span>
  );
}

function StageStateBadge({
  gesture,
  speechStatus,
  isSpeaking,
  deviceConnected,
}: {
  gesture: GestureReading | null;
  speechStatus?: SpeechStatus;
  isSpeaking: boolean;
  deviceConnected?: boolean;
}) {
  if (speechStatus === 'starting') {
    return <Badge variant="info">Starting voice…</Badge>;
  }
  if (isSpeaking || speechStatus === 'speaking') {
    return <Badge variant="solid">Speaking aloud</Badge>;
  }
  if (!gesture) {
    if (deviceConnected) {
      return (
        <Badge variant="live">
          <Bluetooth className="h-3 w-3" aria-hidden="true" />
          <span>Glove Listening</span>
        </Badge>
      );
    }
    return <Badge variant="muted">Idle · Ready</Badge>;
  }
  if (gesture.source === 'device') {
    if (gesture.gestureKind === 'neutral') {
      return <Badge variant="muted">Neutral · {gesture.rawPayload ?? 'G:0'}</Badge>;
    }
    if (gesture.gestureKind === 'unknown') {
      return <Badge variant="warning">Unrecognized · {gesture.rawPayload ?? 'G:X'}</Badge>;
    }
    return <Badge variant="live">ESP32 Live · {gesture.rawPayload ?? 'Recognized'}</Badge>;
  }
  if (gesture.source === 'ble-test') {
    return <Badge variant="bleTest">BLE Connection Test</Badge>;
  }
  if (gesture.source === 'simulated') {
    return <Badge variant="simulated">Simulated Gesture</Badge>;
  }
  return <Badge variant="manual">Manual Phrase</Badge>;
}

export function TranslationDisplay({
  gesture,
  speechStatus = 'idle',
  isSpeaking,
  isLoadingSpeech = false,
  lastSpokenAttempt = null,
  lastConfirmedAttempt = null,
  lastSpokenText = null,
  speechError,
  onClearSpeechError,
  speechSupported,
  showConfidence,
  deviceConnected = false,
  voiceSummary,
  onOpenVoiceSettings,
  onSpeak,
  onStop,
  compact = false,
}: TranslationDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const lastAnnouncedRef = useRef<{ label: string; time: number }>({ label: '', time: 0 });
  const hasGesture = gesture !== null;
  const isLongPhrase = Boolean(gesture && gesture.label.length > 48);

  // Announce new phrases politely without synchronous effect cascading or rapid repeat chatter
  useEffect(() => {
    if (!gesture) return;
    const timer = window.setTimeout(() => {
      const now = Date.now();
      const isSameRapidRepeat =
        lastAnnouncedRef.current.label === gesture.label &&
        now - lastAnnouncedRef.current.time < 900;
      if (!isSameRapidRepeat) {
        lastAnnouncedRef.current = { label: gesture.label, time: now };
        setLiveAnnouncement(gesture.label);
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [gesture]);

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

  const isBusySpeech = isSpeaking || isLoadingSpeech || speechStatus === 'starting';
  const confirmed = lastConfirmedAttempt ?? (lastSpokenAttempt?.isPreview ? null : lastSpokenAttempt);
  const hasSpokenCurrent = Boolean(
    hasGesture &&
      confirmed &&
      (confirmed.tagId ? confirmed.tagId === gesture.id : confirmed.text === gesture.label) &&
      (confirmed.status === 'speaking' || confirmed.status === 'completed')
  ) || Boolean(
    hasGesture &&
      !confirmed &&
      lastSpokenText === gesture.label &&
      speechStatus === 'completed'
  );

  const speechStatusText = (() => {
    if (speechStatus === 'starting' || isLoadingSpeech) return 'Preparing voice…';
    if (isSpeaking || speechStatus === 'speaking') return 'Speaking';
    if (speechStatus === 'error') return 'Speech error';
    if (speechStatus === 'stopped') return `Stopped · ${voiceSummary ?? 'Ready'}`;
    if (speechStatus === 'completed') return `Spoken · ${voiceSummary ?? 'Ready'}`;
    return voiceSummary ?? 'Audio settled';
  })();

  const actionControls = (
    <div className="flex flex-wrap items-center gap-2">
      {speechSupported && (
        isBusySpeech ? (
          <Button
            variant="outline"
            size="md"
            onClick={onStop}
            aria-label={isLoadingSpeech || speechStatus === 'starting' ? 'Cancel starting speech' : 'Stop speech output'}
            className="min-w-[118px] border-primary/60 text-primary-text"
          >
            {isLoadingSpeech || speechStatus === 'starting' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span>{isLoadingSpeech || speechStatus === 'starting' ? 'Cancel' : 'Stop'}</span>
          </Button>
        ) : (
          <Button
            variant="default"
            size="md"
            onClick={onSpeak}
            disabled={!hasGesture}
            aria-label={hasSpokenCurrent ? 'Replay phrase aloud' : 'Speak phrase aloud'}
            className="min-w-[118px]"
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
        size="md"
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
        <DialogPrimitive.Trigger asChild>
          <Button
            variant="ghost"
            size="md"
            aria-label="Open full-screen translation display"
            className="text-muted-foreground hover:text-foreground"
          >
            <Maximize2 className="h-4 w-4" />
            <span className="hidden sm:inline">Full Screen</span>
          </Button>
        </DialogPrimitive.Trigger>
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
    <DialogPrimitive.Root open={!compact && isFullscreen} onOpenChange={setIsFullscreen}>
      <section
        aria-label="Translated message"
        className="overflow-hidden rounded-lg border border-border bg-card shadow-xs"
      >
        {/* Dedicated polite screen-reader announcer preventing rapid chatter */}
        {!compact && (
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {liveAnnouncement}
          </span>
        )}

        {/* Stage Canvas */}
        <div className={cn(compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7')}>
          <div className="mb-4 flex min-h-[24px] flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <StageStateBadge
                gesture={gesture}
                speechStatus={speechStatus}
                isSpeaking={isSpeaking}
                deviceConnected={deviceConnected}
              />
              {hasGesture && isSpeaking && (
                <span className="text-xs font-medium text-muted-foreground">
                  {gesture.source === 'device'
                    ? 'ESP32 Live'
                    : gesture.source === 'simulated'
                      ? 'Simulated'
                      : 'Manual'}
                </span>
              )}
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

          <div
            className={cn(
              'flex flex-col justify-center',
              compact ? 'min-h-[84px]' : 'min-h-[124px] sm:min-h-[156px]'
            )}
          >
            <p
              key={gesture?.id ?? 'empty'}
              className={cn(
                'font-heading font-extrabold leading-tight tracking-tight break-words',
                hasGesture
                  ? compact
                    ? isLongPhrase
                      ? 'text-xl sm:text-2xl text-foreground motion-safe:animate-phrase-update'
                      : 'text-3xl sm:text-4xl text-foreground motion-safe:animate-phrase-update'
                    : isLongPhrase
                      ? 'max-h-[220px] overflow-y-auto scrollbar-thin pr-1 text-2xl sm:text-3xl lg:text-4xl text-foreground motion-safe:animate-phrase-update'
                      : 'text-4xl sm:text-5xl lg:text-6xl text-foreground motion-safe:animate-phrase-update'
                  : 'text-2xl sm:text-3xl font-bold text-muted-foreground'
              )}
            >
              {hasGesture
                ? gesture.label
                : deviceConnected
                  ? 'Glove connected — hold gesture to speak'
                  : 'Ready to communicate'}
            </p>

            {!hasGesture && (
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {deviceConnected
                  ? 'Waiting for a stabilized gesture packet from Voxera-Glove, or choose a quick phrase.'
                  : 'Choose an interactive phrase tile, build a custom sentence, or enable Demo Mode to hear speech output.'}
              </p>
            )}

            {hasGesture && gesture.source === 'ble-test' && (
              <p className="mt-3 text-xs text-muted-foreground">
                BLE connection verified ({gesture.rawPayload ?? 'TEST:HELLO'}). Diagnostic handshake only — not a recognized physical gesture.
              </p>
            )}

            {hasGesture && gesture.source === 'device' && gesture.gestureKind === 'neutral' && (
              <p className="mt-3 text-xs text-muted-foreground">
                Neutral hand position ({gesture.rawPayload ?? 'G:0'}) — duplicate protection reset; auto-speak skipped.
              </p>
            )}

            {hasGesture && gesture.source === 'device' && gesture.gestureKind === 'unknown' && (
              <p className="mt-3 text-xs text-muted-foreground">
                Posture outside calibrated thresholds ({gesture.rawPayload ?? 'G:X'}) — speech suppressed until a valid gesture is recognized.
              </p>
            )}

            {hasGesture &&
              gesture.source === 'device' &&
              gesture.gestureKind !== 'neutral' &&
              gesture.gestureKind !== 'unknown' &&
              gesture.rawPayload && (
                <p className="mt-3 text-xs text-muted-foreground">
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
              <p className="mt-3 text-xs text-muted-foreground tabular">
                Simulated sample (mock: {Math.round(gesture.confidence * 100)}%
                {gesture.latencyMs !== undefined ? `, ${gesture.latencyMs}ms` : ''})
              </p>
            )}
          </div>

          {speechError && (
            <div
              role="status"
              className="mt-4 flex items-start justify-between gap-3 rounded-md border border-warning/55 bg-warning/12 px-3 py-2 text-xs text-warning-foreground"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="leading-relaxed">{speechError}</span>
              </div>
              {onClearSpeechError && (
                <button
                  type="button"
                  onClick={onClearSpeechError}
                  className="inline-flex min-h-[44px] shrink-0 items-center px-2 font-medium underline underline-offset-2 hover:opacity-80"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}
        </div>

        {/* Integrated Speech & Acoustic Waveform Dock */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-muted/35 px-5 py-3 sm:px-7">
          {actionControls}

          {speechSupported && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="inline-flex max-w-full items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5"
                aria-label={isSpeaking ? 'Audio speaking' : 'Audio status'}
              >
                <SpeakingWaveform active={isSpeaking} />
                <span
                  className={cn(
                    'truncate text-xs font-medium',
                    isSpeaking
                      ? 'text-primary-text'
                      : speechStatus === 'error'
                        ? 'text-urgent-text'
                        : 'text-muted-foreground'
                  )}
                >
                  {speechStatusText}
                </span>
              </div>

              {onOpenVoiceSettings && !compact && (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={onOpenVoiceSettings}
                  aria-label="Configure voice output settings"
                  className="px-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">Tune Voice</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Accessible Full-Screen Display */}
      {!compact && (
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/95 motion-safe:data-[state=open]:animate-dialog-overlay" />
          <DialogPrimitive.Content
            aria-modal="true"
            className="fixed inset-0 z-50 flex flex-col justify-between bg-background p-6 focus:outline-none motion-safe:data-[state=open]:animate-dialog-in md:p-10"
          >
            <DialogPrimitive.Title className="sr-only">
              Full-screen translation display
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Large translated phrase display with speak and copy controls. Press Escape or Exit Full Screen to close.
            </DialogPrimitive.Description>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="font-heading text-sm font-bold text-foreground">
                  Voxera SignSpeak
                </span>
                <StageStateBadge
                  gesture={gesture}
                  speechStatus={speechStatus}
                  isSpeaking={isSpeaking}
                  deviceConnected={deviceConnected}
                />
                {speechSupported && (
                  <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                    <SpeakingWaveform active={isSpeaking} />
                  </span>
                )}
              </div>
              <DialogPrimitive.Close asChild>
                <Button
                  variant="outline"
                  size="md"
                  aria-label="Exit full-screen display"
                >
                  <Minimize2 className="h-4 w-4" />
                  <span>Exit Full Screen</span>
                </Button>
              </DialogPrimitive.Close>
            </div>

            <div className="my-auto max-h-[65vh] overflow-y-auto py-8 text-center scrollbar-thin">
              <p
                key={gesture?.id ?? 'fullscreen-empty'}
                className={cn(
                  'mx-auto max-w-5xl font-heading font-extrabold leading-tight tracking-tight break-words',
                  hasGesture
                    ? isLongPhrase
                      ? 'text-3xl sm:text-5xl md:text-6xl text-foreground motion-safe:animate-phrase-update'
                      : 'text-5xl sm:text-7xl md:text-8xl text-foreground motion-safe:animate-phrase-update'
                    : 'text-3xl sm:text-4xl font-semibold text-muted-foreground'
                )}
              >
                {hasGesture ? gesture.label : 'Ready to communicate'}
              </p>
              {speechError && (
                <p role="status" className="mx-auto mt-6 max-w-2xl text-sm text-warning-foreground">
                  {speechError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-6">
              {speechSupported && (
                isBusySpeech ? (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={onStop}
                    className="min-w-[140px] border-primary/40 text-primary-text"
                  >
                    {isLoadingSpeech || speechStatus === 'starting' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <VolumeX className="h-5 w-5" />
                    )}
                    <span>{isLoadingSpeech || speechStatus === 'starting' ? 'Cancel' : 'Stop'}</span>
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    size="lg"
                    onClick={onSpeak}
                    disabled={!hasGesture}
                    className="min-w-[140px]"
                  >
                    {hasSpokenCurrent ? <RotateCcw className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    <span>{hasSpokenCurrent ? 'Replay' : 'Speak'}</span>
                  </Button>
                )
              )}
              <Button
                variant="outline"
                size="lg"
                onClick={handleCopy}
                disabled={!hasGesture}
                className="min-w-[140px]"
              >
                {copied ? <Check className="h-5 w-5 text-success" /> : <Copy className="h-5 w-5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      )}
    </DialogPrimitive.Root>
  );
}
