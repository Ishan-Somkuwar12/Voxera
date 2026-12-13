import { useState } from 'react';
import { Search, Play, X, Info } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';
import { SUPPORTED_GESTURES } from '../../lib/constants';
import type { GestureDefinition } from '../../lib/constants';
import { cn } from '../../lib/utils';

type TierFilter = 'all' | 'primary-target' | 'experimental' | 'planned';

const CATEGORIES = [...new Set(SUPPORTED_GESTURES.map(g => g.category))];

interface GestureLibraryProps {
  onTestGesture?: (label: string) => void;
}

function SupportTierBadge({ tier }: { tier: GestureDefinition['hardwareSupport'] }) {
  if (tier === 'primary-target') {
    return <Badge variant="default">Core Candidate</Badge>;
  }
  if (tier === 'experimental') {
    return <Badge variant="simulated">Experimental</Badge>;
  }
  return <Badge variant="muted">Planned</Badge>;
}

function GestureRow({
  gesture,
  onTest,
}: {
  gesture: GestureDefinition;
  onTest?: (label: string) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/50">
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-foreground">{gesture.label}</span>
          <Badge variant="outline" className="text-[11px]">
            {gesture.category}
          </Badge>
          <SupportTierBadge tier={gesture.hardwareSupport} />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {gesture.description}
        </p>
        {gesture.singleGloveNote && (
          <p className="text-[11px] text-muted-foreground">{gesture.singleGloveNote}</p>
        )}
      </div>

      {onTest && (
        <Tooltip content={`Simulate "${gesture.label}"`} side="left">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onTest(gesture.label)}
            aria-label={`Simulate ${gesture.label} gesture`}
            className="min-h-[36px] min-w-[36px] shrink-0 text-muted-foreground hover:text-primary-text"
          >
            <Play className="h-3.5 w-3.5" />
          </Button>
        </Tooltip>
      )}
    </div>
  );
}

export function GestureLibrary({ onTestGesture }: GestureLibraryProps) {
  const [search, setSearch] = useState('');
  const [activeTier, setActiveTier] = useState<TierFilter>('all');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = SUPPORTED_GESTURES.filter(g => {
    const q = search.toLowerCase();
    const matchSearch =
      g.label.toLowerCase().includes(q) ||
      g.description.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q);
    const matchTier = activeTier === 'all' || g.hardwareSupport === activeTier;
    const matchCat = !activeCategory || g.category === activeCategory;
    return matchSearch && matchTier && matchCat;
  });

  const primaryCount = SUPPORTED_GESTURES.filter(g => g.hardwareSupport === 'primary-target').length;
  const experimentalCount = SUPPORTED_GESTURES.filter(g => g.hardwareSupport === 'experimental').length;
  const plannedCount = SUPPORTED_GESTURES.filter(g => g.hardwareSupport === 'planned').length;

  return (
    <div className="space-y-2.5">
      <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-2.5 text-xs leading-snug text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-text" />
        <p>
          Single-glove flex-sensor reference (5 fingers). Gestures are not yet hardware-validated and do not represent full ISL/ASL coverage.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search gestures…"
          aria-label="Search gesture reference library"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="h-9 pl-8 pr-8 text-sm"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear gesture search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by prototype readiness">
        {(
          [
            { id: 'all', label: `All (${SUPPORTED_GESTURES.length})` },
            { id: 'primary-target', label: `Core (${primaryCount})` },
            { id: 'experimental', label: `Experimental (${experimentalCount})` },
            { id: 'planned', label: `Planned (${plannedCount})` },
          ] as const
        ).map(tier => (
          <button
            key={tier.id}
            type="button"
            onClick={() => setActiveTier(tier.id)}
            className={cn(
              'min-h-[30px] rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
              activeTier === tier.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            {tier.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => setActiveCategory(null)}
          className={cn(
            'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
            !activeCategory
              ? 'bg-secondary text-secondary-foreground font-semibold'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          All Categories
        </button>
        {CATEGORIES.map(cat => (
          <button
            type="button"
            key={cat}
            onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            className={cn(
              'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
              activeCategory === cat
                ? 'bg-secondary text-secondary-foreground font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="max-h-56 space-y-0.5 overflow-y-auto scrollbar-thin -mx-1 px-1">
        {filtered.length === 0 ? (
          <p className="py-5 text-center text-sm text-muted-foreground">
            No gestures match your filter.
          </p>
        ) : (
          filtered.map(g => <GestureRow key={g.id} gesture={g} onTest={onTestGesture} />)
        )}
      </div>
    </div>
  );
}
