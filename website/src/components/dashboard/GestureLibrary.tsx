import { useState } from 'react';
import { Search, Play, X, Info, ArrowUpRight, Hand } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { HandPostureSvg } from '../ui/HandPostureSvg';
import { SUPPORTED_GESTURES } from '../../lib/constants';
import type { GestureDefinition } from '../../lib/constants';
import { cn } from '../../lib/utils';

type TierFilter = 'all' | 'primary-target' | 'experimental' | 'planned';

const CATEGORIES = [...new Set(SUPPORTED_GESTURES.map(g => g.category))];

interface GestureLibraryProps {
  onTestGesture?: (label: string) => void;
  onJumpToSpeak?: () => void;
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

const FINGER_LIST = [
  { key: 'thumb', label: 'Thumb' },
  { key: 'index', label: 'Index' },
  { key: 'middle', label: 'Middle' },
  { key: 'ring', label: 'Ring' },
  { key: 'pinky', label: 'Little' },
] as const;

export function GestureLibrary({ onTestGesture, onJumpToSpeak }: GestureLibraryProps) {
  const [search, setSearch] = useState('');
  const [activeTier, setActiveTier] = useState<TierFilter>('all');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(SUPPORTED_GESTURES[0]?.id ?? 'i-need-help');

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

  const selectedGesture =
    SUPPORTED_GESTURES.find(g => g.id === selectedId) ??
    filtered[0] ??
    SUPPORTED_GESTURES[0];

  const primaryCount = SUPPORTED_GESTURES.filter(g => g.hardwareSupport === 'primary-target').length;
  const experimentalCount = SUPPORTED_GESTURES.filter(g => g.hardwareSupport === 'experimental').length;
  const plannedCount = SUPPORTED_GESTURES.filter(g => g.hardwareSupport === 'planned').length;

  return (
    <div className="space-y-4">
      {/* Studio Toolbar */}
      <section
        aria-label="Gesture filter controls"
        className="rounded-lg border border-border bg-card p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Hand className="h-4 w-4 text-primary-text" aria-hidden="true" />
              <h1 className="font-heading text-lg font-bold tracking-tight text-foreground">
                Gesture Reference Studio
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Explore all {SUPPORTED_GESTURES.length} documented single-glove hand postures, nominal bend illustrations, and hardware readiness tiers.
            </p>
          </div>

          <div className="w-full space-y-1.5 md:w-72">
            <label
              htmlFor="gesture-search-input"
              className="block text-xs font-medium text-foreground"
            >
              Search gestures
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="gesture-search-input"
                type="text"
                placeholder="Search by phrase, sign, or category…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-11 text-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear gesture search"
                  className="absolute right-0 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-border/70 pt-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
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
                  'min-h-[44px] rounded-md border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.985]',
                  activeTier === tier.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input bg-background/70 text-foreground hover:bg-muted'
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
                'min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                !activeCategory
                  ? 'border-border bg-secondary text-secondary-foreground font-semibold'
                  : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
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
                  'min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                  activeCategory === cat
                    ? 'border-border bg-secondary text-secondary-foreground font-semibold'
                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split: Visual Tile Grid + Interactive Expanded Inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        {/* Interactive Tile Grid */}
        <section aria-label="Gesture tiles" className="min-w-0">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center">
              <p className="font-heading text-sm font-semibold text-foreground">
                No gestures match your current filter.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Clear your search query or select a different readiness tier.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map(gesture => {
                const isSelected = selectedGesture?.id === gesture.id;
                return (
                  <button
                    key={gesture.id}
                    type="button"
                    onClick={() => setSelectedId(gesture.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'group flex flex-col justify-between rounded-lg border p-3.5 text-left transition-[background-color,border-color,transform,box-shadow] duration-150 ease-out motion-safe:active:scale-[0.985]',
                      isSelected
                        ? 'border-primary bg-accent/55 ring-1 ring-primary/35 shadow-xs'
                        : 'border-border bg-card hover:border-primary/50 hover:bg-accent/25'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <HandPostureSvg
                        fingerFlex={gesture.fingerFlex}
                        size="sm"
                        active={isSelected}
                      />
                      <SupportTierBadge tier={gesture.hardwareSupport} />
                    </div>

                    <div className="mt-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-heading text-base font-bold text-foreground">
                          {gesture.label}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {gesture.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {gesture.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Expanded Gesture Inspector (top on mobile, sticky inspector on desktop) */}
        {selectedGesture && (
          <aside
            aria-label="Expanded gesture preview"
            className="order-first min-w-0 lg:order-last lg:sticky lg:top-20 lg:self-start"
          >
            <div
              key={selectedGesture.id}
              className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-xs motion-safe:animate-phrase-update"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-primary-text">
                    Spoken Phrase Preview
                  </span>
                  <h2 className="mt-0.5 font-heading text-2xl font-extrabold tracking-tight text-foreground">
                    {selectedGesture.label}
                  </h2>
                </div>
                <SupportTierBadge tier={selectedGesture.hardwareSupport} />
              </div>

              {/* Large Interactive SVG Hand Illustration */}
              <div className="flex flex-col items-center justify-center rounded-md border border-border bg-muted/40 px-4 py-4">
                <HandPostureSvg
                  fingerFlex={selectedGesture.fingerFlex}
                  size="lg"
                  active
                  showLabels
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Nominal hand posture illustration (not live hardware data)
                </p>
              </div>

              <div className="space-y-1.5 text-xs leading-relaxed">
                <p className="text-foreground">{selectedGesture.description}</p>
                {selectedGesture.singleGloveNote && (
                  <p className="text-muted-foreground">{selectedGesture.singleGloveNote}</p>
                )}
              </div>

              {/* 5-Finger Nominal Flex Profile */}
              <div className="space-y-2 border-t border-border/70 pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">Reference flex profile</span>
                  <span className="text-muted-foreground">Category: {selectedGesture.category}</span>
                </div>
                <div className="space-y-1.5">
                  {FINGER_LIST.map(f => {
                    const pct = selectedGesture.fingerFlex[f.key];
                    return (
                      <div key={f.key} className="flex items-center gap-2">
                        <span className="w-12 font-mono text-xs text-muted-foreground">
                          {f.label}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full border border-border bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-mono text-xs text-muted-foreground tabular">
                          {pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-border/70 pt-3">
                {onTestGesture && (
                  <Button
                    variant="default"
                    size="md"
                    onClick={() => onTestGesture(selectedGesture.label)}
                    className="w-full"
                  >
                    <Play className="h-4 w-4" />
                    <span>Simulate &amp; Speak &ldquo;{selectedGesture.label}&rdquo;</span>
                  </Button>
                )}
                {onJumpToSpeak && (
                  <Button
                    variant="outline"
                    size="md"
                    onClick={onJumpToSpeak}
                    className="w-full"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                    <span>View in Speak Stage</span>
                  </Button>
                )}
              </div>

              <div className="flex items-start gap-2 rounded-md border border-info/35 bg-info/10 p-2.5 text-xs leading-relaxed text-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-info-text" aria-hidden="true" />
                <p>
                  Single-glove 5-flex-sensor architecture. Gestures marked Experimental or Planned are unvalidated without hardware recalibration.
                </p>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
