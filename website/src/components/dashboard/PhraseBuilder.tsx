import { useEffect, useCallback, useState } from 'react';
import { Volume2, RotateCcw, VolumeX, Undo2, Trash2, Copy, Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface PhraseBuilderProps {
  words: string[];
  isSpeaking: boolean;
  speechSupported: boolean;
  onSpeak: (phrase: string) => void;
  onStop: () => void;
  onBackspace: () => void;
  onClear: () => void;
}

export function PhraseBuilder({
  words,
  isSpeaking,
  speechSupported,
  onSpeak,
  onStop,
  onBackspace,
  onClear,
}: PhraseBuilderProps) {
  const [copied, setCopied] = useState(false);
  const [spokenPhrase, setSpokenPhrase] = useState<string | null>(null);
  const phrase = words.join(' ');

  const handleSpeak = useCallback(() => {
    if (isSpeaking) {
      onStop();
    } else if (phrase) {
      setSpokenPhrase(phrase);
      onSpeak(phrase);
    }
  }, [isSpeaking, phrase, onSpeak, onStop]);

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

  const isReplay = Boolean(phrase && spokenPhrase === phrase);

  return (
    <section
      aria-label="Phrase builder"
      className="rounded-xl border border-border bg-card p-4 shadow-xs"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-foreground">Phrase Builder</h2>
          {words.length > 0 && (
            <span className="text-xs text-muted-foreground tabular">
              {words.length} {words.length === 1 ? 'word' : 'words'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            disabled={words.length === 0}
            aria-label="Copy built phrase"
            className="h-9 px-2.5 text-muted-foreground hover:text-foreground"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackspace}
            disabled={words.length === 0}
            aria-label="Undo last word (Shift+Backspace)"
            className="h-9 px-2.5 text-muted-foreground hover:text-foreground"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Undo</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={words.length === 0}
            aria-label="Clear phrase"
            className="h-9 px-2.5 text-muted-foreground hover:text-urgent-text"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div
          className={cn(
            'min-h-[44px] flex-1 flex flex-wrap items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/35 px-3 py-1.5',
            words.length === 0 && 'text-sm text-muted-foreground'
          )}
        >
          {words.length === 0 ? (
            <span>Selected words form a sentence here</span>
          ) : (
            words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="rounded-md bg-primary/10 px-2 py-0.5 text-sm font-medium text-primary-text"
              >
                {word}
              </span>
            ))
          )}
        </div>

        {speechSupported && (
          <Button
            variant={isSpeaking ? 'outline' : 'secondary'}
            size="touch"
            onClick={handleSpeak}
            disabled={words.length === 0 && !isSpeaking}
            aria-label={isSpeaking ? 'Stop speaking phrase' : 'Speak built phrase'}
            className="shrink-0"
          >
            {isSpeaking ? (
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
    </section>
  );
}
