import { useState } from 'react';
import { Search, Play, X } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { SUPPORTED_GESTURES } from '../../lib/constants';
import type { GestureDefinition } from '../../lib/constants';
import { cn } from '../../lib/utils';

const CATEGORIES = [...new Set(SUPPORTED_GESTURES.map(g => g.category))];

const CATEGORY_COLOR: Record<string, string> = {
  Greeting:      'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  Polite:        'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  Response:      'bg-green-500/10 text-green-600 dark:text-green-400',
  Urgent:        'bg-red-500/10 text-red-600 dark:text-red-400',
  Affirmative:   'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Negative:      'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  'Basic Needs': 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  Action:        'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  Emotion:       'bg-pink-500/10 text-pink-600 dark:text-pink-400',
};

interface GestureLibraryProps {
  onTestGesture?: (label: string) => void;
}

function GestureRow({
  gesture,
  onTest,
}: {
  gesture: GestureDefinition;
  onTest?: (label: string) => void;
}) {
  return (
    <div className="group flex items-start justify-between gap-2 rounded-md px-2.5 py-2.5 hover:bg-muted/50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{gesture.label}</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-2xs font-medium',
              CATEGORY_COLOR[gesture.category] ?? 'bg-muted text-muted-foreground'
            )}
          >
            {gesture.category}
          </span>
        </div>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          {gesture.description}
        </p>
      </div>
      {onTest && (
        <Tooltip content={`Simulate "${gesture.label}"`} side="left">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onTest(gesture.label)}
            aria-label={`Simulate ${gesture.label}`}
            className="h-7 w-7 shrink-0 text-muted-foreground opacity-75 hover:opacity-100 hover:text-primary"
          >
            <Play className="h-3 w-3" />
          </Button>
        </Tooltip>
      )}
    </div>
  );
}

export function GestureLibrary({ onTestGesture }: GestureLibraryProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = SUPPORTED_GESTURES.filter(g => {
    const q = search.toLowerCase();
    const matchSearch =
      g.label.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q);
    const matchCat = !activeCategory || g.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          type="text"
          placeholder="Search gestures…"
          aria-label="Search supported gestures"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-8 pr-8 h-8 text-sm"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory(null)}
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
            !activeCategory
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
        >
          All <span className="ml-1 opacity-70">{SUPPORTED_GESTURES.length}</span>
        </button>
        {CATEGORIES.map(cat => {
          const count = SUPPORTED_GESTURES.filter(g => g.category === cat).length;
          return (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
              className={cn(
                'rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {cat} <span className="ml-1 opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Results */}
      <div className="max-h-72 overflow-y-auto scrollbar-thin -mx-1 px-1">
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No gestures match &ldquo;{search}&rdquo;
          </p>
        ) : (
          <div className="space-y-0.5">
            {filtered.map(g => (
              <GestureRow key={g.id} gesture={g} onTest={onTestGesture} />
            ))}
          </div>
        )}
      </div>

      {activeCategory && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Showing {filtered.length} of {SUPPORTED_GESTURES.length} gestures
        </p>
      )}
    </div>
  );
}
