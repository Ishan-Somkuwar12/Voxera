import { useEffect, useCallback, useState } from 'react';
import {
  Volume2,
  RotateCcw,
  VolumeX,
  Undo2,
  Trash2,
  Copy,
  Check,
  BookmarkPlus,
  Loader2,
  Plus,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import type { PhraseMutationResult } from '../../lib/personalPhrases';
import type { CustomPhrase, PhraseCategory, SpeechAttempt, SpeechStatus } from '../../types';

interface PhraseBuilderProps {
  words: string[];
  speechStatus?: SpeechStatus;
  isSpeaking: boolean;
  isLoadingSpeech?: boolean;
  lastSpokenAttempt?: SpeechAttempt | null;
  lastConfirmedAttempt?: SpeechAttempt | null;
  speechSupported: boolean;
  customPhrases?: CustomPhrase[];
  onSpeak: (phrase: string) => void;
  onStop: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onAppendWord?: (phrase: string) => void;
  onSaveCustomPhrase?: (label: string, category?: PhraseCategory) => PhraseMutationResult;
}

export function PhraseBuilder({
  words,
  speechStatus = 'idle',
  isSpeaking,
  isLoadingSpeech = false,
  lastSpokenAttempt = null,
  lastConfirmedAttempt = null,
  speechSupported,
  customPhrases = [],
  onSpeak,
  onStop,
  onBackspace,
  onClear,
  onAppendWord,
  onSaveCustomPhrase,
}: PhraseBuilderProps) {
  const [copied, setCopied] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{ text: string; isError?: boolean } | null>(null);
  const phrase = words.join(' ');
  const confirmed = lastConfirmedAttempt ?? (lastSpokenAttempt?.isPreview ? null : lastSpokenAttempt);

  const isBusySpeech = isSpeaking || isLoadingSpeech || speechStatus === 'starting';

  const handleSpeak = useCallback(() => {
    if (isBusySpeech) {
      onStop();
    } else if (phrase) {
      onSpeak(phrase);
    }
  }, [isBusySpeech, phrase, onSpeak, onStop]);

  const handleCopy = async () => {
    if (!phrase) return;
    try {
      await navigator.clipboard.writeText(phrase);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSavePhrase = () => {
    if (!phrase || !onSaveCustomPhrase) return;
    const res = onSaveCustomPhrase(phrase, 'daily');
    if (res.ok) {
      setSaveNotice({ text: 'Saved to Custom Phrases.' });
    } else {
      setSaveNotice({ text: res.error ?? 'Could not save phrase.', isError: true });
    }
    setTimeout(() => setSaveNotice(null), 3000);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space' && e.shiftKey && words.length > 0) {
        e.preventDefault();
        handleSpeak();
      }
      if (e.code === 'Backspace' && e.shiftKey && words.length > 0) {
        e.preventDefault();
        onBackspace();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [words.length, handleSpeak, onBackspace]);

  const isReplay = Boolean(
    phrase &&
      confirmed &&
      !confirmed.isPreview &&
      confirmed.text === phrase &&
      (confirmed.status === 'speaking' || confirmed.status === 'completed')
  );

  return (
    <section
      aria-label="Sentence Composer"
      className="space-y-2.5 rounded-lg border border-border bg-card p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-heading text-sm font-bold tracking-tight text-foreground">
            Sentence Composer
          </h2>
          <span className="text-xs text-muted-foreground tabular">
            {words.length > 0
              ? `${words.length} ${words.length === 1 ? 'part' : 'parts'} · Shift+Space to speak`
              : 'Phrases & gestures append here'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {onSaveCustomPhrase && (
            <Button
              variant="ghost"
              size="md"
              onClick={handleSavePhrase}
              disabled={words.length === 0}
              aria-label="Save composed sentence as a custom phrase"
              className="px-2.5 text-xs text-primary-text hover:text-primary-text"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              <span>Save</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="md"
            onClick={handleCopy}
            disabled={words.length === 0}
            aria-label="Copy built phrase"
            className="px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={onBackspace}
            disabled={words.length === 0}
            aria-label="Undo last word (Shift+Backspace)"
            className="px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Undo</span>
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={onClear}
            disabled={words.length === 0}
            aria-label="Clear phrase"
            className="px-2.5 text-xs text-muted-foreground hover:text-urgent-text"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div
          className={cn(
            'max-h-36 min-h-[44px] flex-1 overflow-y-auto scrollbar-thin flex flex-wrap items-center gap-1.5 rounded-md border border-dashed border-input/70 bg-muted/45 px-3 py-1.5',
            words.length === 0 && 'text-sm text-muted-foreground'
          )}
        >
          {words.length === 0 ? (
            <span>Tap quick phrases, insert custom phrases, or sign gestures to build a sentence…</span>
          ) : (
            words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-flex max-w-full break-words items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-sm font-medium text-primary-text motion-safe:animate-phrase-update"
              >
                {word}
              </span>
            ))
          )}
        </div>

        {speechSupported && (
          <Button
            variant={isBusySpeech ? 'outline' : 'secondary'}
            size="md"
            onClick={handleSpeak}
            disabled={words.length === 0 && !isBusySpeech}
            aria-label={isBusySpeech ? 'Stop speaking phrase' : 'Speak built phrase'}
            className="shrink-0"
          >
            {isLoadingSpeech || speechStatus === 'starting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Cancel</span>
              </>
            ) : isSpeaking ? (
              <>
                <VolumeX className="h-4 w-4" />
                <span>Stop</span>
              </>
            ) : isReplay ? (
              <>
                <RotateCcw className="h-4 w-4" />
                <span>Replay Phrase</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                <span>Speak Phrase</span>
              </>
            )}
          </Button>
        )}
      </div>

      {saveNotice && (
        <p
          role="status"
          className={cn(
            'text-xs font-medium',
            saveNotice.isError ? 'text-urgent-text' : 'text-success'
          )}
        >
          {saveNotice.text}
        </p>
      )}

      {/* Custom Phrase Quick-Insert Bar inside Composer */}
      {customPhrases.length > 0 && onAppendWord && (
        <div className="space-y-1.5 border-t border-border/60 pt-2.5">
          <p className="text-xs font-medium text-muted-foreground">
            Insert custom phrase (builds quietly):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {customPhrases.slice(0, 10).map(cp => (
              <button
                key={`composer-${cp.id}`}
                type="button"
                onClick={() => onAppendWord(cp.label)}
                className="inline-flex min-h-[44px] max-w-[220px] items-center gap-1 rounded-md border border-input bg-background/70 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/60 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="h-3 w-3 shrink-0 text-primary-text" aria-hidden="true" />
                <span className="truncate">{cp.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
