import { useEffect, useCallback, useState } from 'react';
import { Volume2, Delete, X, Copy, Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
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
  const phrase = words.join(' ');

  const handleSpeak = useCallback(() => {
    if (isSpeaking) {
      onStop();
    } else if (phrase) {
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

  // Keyboard shortcuts: Shift+Space to speak phrase, Shift+Backspace to undo last word
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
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

  return (
    <section
      aria-label="Phrase builder"
      className="rounded-lg border border-border bg-card shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <span className="text-2xs font-semibold uppercase tracking-widest text-muted-foreground">
          Phrase Builder
        </span>
        <div className="flex items-center gap-1">
          <Tooltip content={copied ? 'Copied phrase' : 'Copy phrase'} side="bottom">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCopy}
              disabled={words.length === 0}
              aria-label="Copy phrase"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
          </Tooltip>
          <Tooltip content="Delete last word (Shift+Backspace)" side="bottom">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onBackspace}
              disabled={words.length === 0}
              aria-label="Delete last word"
            >
              <Delete className="h-3.5 w-3.5" />
            </Button>
          </Tooltip>
          <Tooltip content="Clear phrase" side="bottom">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClear}
              disabled={words.length === 0}
              aria-label="Clear phrase"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className="p-3">
        {/* Word chips */}
        <div
          className={cn(
            'min-h-[44px] flex flex-wrap items-center gap-1.5 rounded border border-dashed border-border p-2',
            words.length === 0 && 'text-xs text-muted-foreground'
          )}
        >
          {words.length === 0 ? (
            <span className="px-1">Accumulated signs will form a sentence here…</span>
          ) : (
            words.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="rounded-sm bg-primary/10 px-2 py-0.5 text-sm font-medium text-primary"
              >
                {word}
              </span>
            ))
          )}
        </div>

        {/* Speak action */}
        {speechSupported && (
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {words.length > 0
                ? `${words.length} word${words.length !== 1 ? 's' : ''}`
                : 'Combine multiple signs and speak as one sentence'}
            </p>
            <Tooltip content="Speak full phrase (Shift+Space)" side="top">
              <Button
                variant={isSpeaking ? 'outline' : 'default'}
                size="sm"
                onClick={handleSpeak}
                disabled={words.length === 0 && !isSpeaking}
                aria-label={isSpeaking ? 'Stop speaking' : 'Speak phrase'}
              >
                <Volume2 className="h-3.5 w-3.5" />
                {isSpeaking ? 'Stop' : 'Speak Phrase'}
              </Button>
            </Tooltip>
          </div>
        )}
      </div>
    </section>
  );
}
