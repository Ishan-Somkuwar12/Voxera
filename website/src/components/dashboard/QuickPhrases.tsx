import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { QUICK_PHRASES } from '../../lib/constants';
import { cn } from '../../lib/utils';

interface QuickPhrasesProps {
  onSelectPhrase: (label: string) => void;
}

export function QuickPhrases({ onSelectPhrase }: QuickPhrasesProps) {
  const [customPhrase, setCustomPhrase] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customPhrase.trim();
    if (!trimmed) return;
    onSelectPhrase(trimmed);
    setCustomPhrase('');
  };

  return (
    <section
      aria-label="Quick phrases"
      className="rounded-xl border border-border bg-card p-4 shadow-xs"
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">Quick Phrases</h2>
        <span className="text-xs text-muted-foreground">Tap to speak</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {QUICK_PHRASES.map(phrase => (
          <Button
            key={phrase.id}
            variant={phrase.urgent ? 'urgent-outline' : 'outline'}
            size="touch"
            onClick={() => onSelectPhrase(phrase.label)}
            className={cn(
              'justify-center text-sm font-medium',
              phrase.urgent && 'font-semibold'
            )}
          >
            {phrase.label}
          </Button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <Input
          type="text"
          value={customPhrase}
          onChange={e => setCustomPhrase(e.target.value)}
          placeholder="Type a custom phrase…"
          aria-label="Type a custom phrase"
          className="min-h-[44px] flex-1"
        />
        <Button
          type="submit"
          variant="default"
          size="icon-touch"
          disabled={!customPhrase.trim()}
          aria-label="Use custom phrase"
          className="shrink-0"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </section>
  );
}
