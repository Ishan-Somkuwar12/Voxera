import { useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Send,
  AlertTriangle,
  Hand,
  HeartHandshake,
  Check,
  X,
  MessageSquareHeart,
  Droplets,
  OctagonX,
  Volume2,
  Star,
  Plus,
  Pencil,
  Trash2,
  Undo2,
  BookmarkPlus,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Badge } from '../ui/Badge';
import { QUICK_PHRASES } from '../../lib/constants';
import {
  MAX_CUSTOM_PHRASE_LENGTH,
  PHRASE_CATEGORIES,
  type DeletedPhraseRecord,
  type PhraseMutationResult,
} from '../../lib/personalPhrases';
import { cn } from '../../lib/utils';
import type { CustomPhrase, PhraseCategory } from '../../types';

interface QuickPhrasesProps {
  onSelectPhrase: (label: string) => void;
  onAppendToComposer?: (label: string) => void;
  activePhraseLabel?: string | null;
  customPhrases: CustomPhrase[];
  favouriteIds: string[];
  isFavourite: (id: string) => boolean;
  onToggleFavourite: (id: string) => void;
  onAddCustomPhrase: (label: string, category: PhraseCategory) => PhraseMutationResult;
  onEditCustomPhrase: (id: string, label: string, category: PhraseCategory) => PhraseMutationResult;
  onDeleteCustomPhrase: (id: string) => DeletedPhraseRecord | null;
  lastDeleted: DeletedPhraseRecord | null;
  onUndoDelete: () => void;
  onDismissUndo: () => void;
  storageNotice?: string | null;
  onDismissStorageNotice?: () => void;
}

const PHRASE_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    group: 'urgent' | 'core' | 'needs';
  }
> = {
  'i-need-help': { icon: AlertTriangle, group: 'urgent' },
  hello: { icon: Hand, group: 'core' },
  'thank-you': { icon: HeartHandshake, group: 'core' },
  yes: { icon: Check, group: 'core' },
  no: { icon: X, group: 'core' },
  please: { icon: MessageSquareHeart, group: 'needs' },
  water: { icon: Droplets, group: 'needs' },
  stop: { icon: OctagonX, group: 'needs' },
};

const CATEGORY_SELECT_OPTIONS = PHRASE_CATEGORIES.map(c => ({
  value: c.id,
  label: c.label,
}));

const CATEGORY_LABEL_MAP: Record<PhraseCategory, string> = {
  daily: 'Daily',
  core: 'Core',
  needs: 'Needs',
  urgent: 'Urgent',
  people: 'People',
};

export function QuickPhrases({
  onSelectPhrase,
  onAppendToComposer,
  activePhraseLabel,
  customPhrases,
  favouriteIds,
  isFavourite,
  onToggleFavourite,
  onAddCustomPhrase,
  onEditCustomPhrase,
  onDeleteCustomPhrase,
  lastDeleted,
  onUndoDelete,
  onDismissUndo,
  storageNotice,
  onDismissStorageNotice,
}: QuickPhrasesProps) {
  const [oneOffPhrase, setOneOffPhrase] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | PhraseCategory>('all');
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newCategory, setNewCategory] = useState<PhraseCategory>('daily');
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editCategory, setEditCategory] = useState<PhraseCategory>('daily');
  const [editError, setEditError] = useState<string | null>(null);

  const urgentPhrase = QUICK_PHRASES.find(p => p.urgent);
  const corePhrases = QUICK_PHRASES.filter(p => !p.urgent && PHRASE_META[p.id]?.group === 'core');
  const needPhrases = QUICK_PHRASES.filter(p => !p.urgent && PHRASE_META[p.id]?.group === 'needs');

  // Resolve favourite items cleanly across both built-in constants and custom phrases
  const favouriteItems = favouriteIds
    .map(id => {
      const builtIn = QUICK_PHRASES.find(p => p.id === id);
      if (builtIn) {
        return { id: builtIn.id, label: builtIn.label, urgent: builtIn.urgent, isCustom: false };
      }
      const custom = customPhrases.find(p => p.id === id);
      if (custom) {
        return {
          id: custom.id,
          label: custom.label,
          urgent: custom.category === 'urgent',
          isCustom: true,
        };
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const filteredCustomPhrases =
    activeCategory === 'all'
      ? customPhrases
      : customPhrases.filter(p => p.category === activeCategory);

  const handleOneOffSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = oneOffPhrase.trim();
    if (!trimmed) return;
    onSelectPhrase(trimmed);
    setOneOffPhrase('');
  };

  const handleQuickSaveFromInput = () => {
    const trimmed = oneOffPhrase.trim();
    if (!trimmed) return;
    const res = onAddCustomPhrase(trimmed, 'daily');
    if (res.ok) {
      setOneOffPhrase('');
      setActiveCategory('all');
      setFormFeedback(null);
    } else if (res.error) {
      setFormFeedback(res.error);
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onAddCustomPhrase(newLabel, newCategory);
    if (res.ok) {
      setNewLabel('');
      setFormFeedback(null);
      setIsAddingCustom(false);
      if (activeCategory !== 'all' && activeCategory !== newCategory) {
        setActiveCategory('all');
      }
    } else {
      setFormFeedback(res.error ?? 'Could not save phrase.');
    }
  };

  const handleAddKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsAddingCustom(false);
      setFormFeedback(null);
    }
  };

  const startEdit = (phrase: CustomPhrase) => {
    setEditingId(phrase.id);
    setEditLabel(phrase.label);
    setEditCategory(phrase.category);
    setEditError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditError(null);
  };

  const handleSaveEdit = (e: FormEvent, id: string) => {
    e.preventDefault();
    const res = onEditCustomPhrase(id, editLabel, editCategory);
    if (res.ok) {
      setEditingId(null);
      setEditError(null);
    } else {
      setEditError(res.error ?? 'Could not update phrase.');
    }
  };

  return (
    <section
      aria-label="Interactive phrase deck"
      className="space-y-4 rounded-lg border border-border bg-card p-4 shadow-xs sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-heading text-base font-bold tracking-tight text-foreground">
          Phrase Deck
        </h2>
        <span className="text-xs text-muted-foreground">Tap tile to speak · ★ to pin</span>
      </div>

      {storageNotice && (
        <div
          role="status"
          className="flex items-start justify-between gap-2 rounded-md border border-warning/55 bg-warning/12 px-3 py-2 text-xs text-warning-foreground"
        >
          <span>{storageNotice}</span>
          {onDismissStorageNotice && (
            <button
              type="button"
              onClick={onDismissStorageNotice}
              className="inline-flex min-h-[44px] shrink-0 items-center px-2 font-medium underline underline-offset-2"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Prominent Urgent Action with Pin Toggle */}
      {urgentPhrase && (
        <div
          className={cn(
            'flex items-stretch overflow-hidden rounded-lg border transition-[background-color,border-color,box-shadow] duration-150 ease-out',
            activePhraseLabel === urgentPhrase.label
              ? 'border-urgent bg-urgent/15 text-urgent-text ring-1 ring-urgent/40 shadow-xs'
              : 'border-urgent/60 bg-urgent/10 text-urgent-text'
          )}
        >
          <button
            type="button"
            onClick={() => onSelectPhrase(urgentPhrase.label)}
            aria-pressed={activePhraseLabel === urgentPhrase.label}
            className="group flex min-h-[64px] flex-1 items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-urgent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-urgent/40 bg-card text-urgent-text">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-heading text-base font-bold leading-tight">{urgentPhrase.label}</p>
                <p className="mt-0.5 text-xs text-urgent-text/90">
                  Urgent assistance · Immediate voice output
                </p>
              </div>
            </div>
            <Volume2
              className="h-4 w-4 shrink-0 opacity-75 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite(urgentPhrase.id)}
            aria-pressed={isFavourite(urgentPhrase.id)}
            aria-label={
              isFavourite(urgentPhrase.id)
                ? `Unpin ${urgentPhrase.label} from favourites`
                : `Pin ${urgentPhrase.label} to favourites`
            }
            className="inline-flex min-h-[64px] w-11 shrink-0 items-center justify-center border-l border-urgent/30 text-urgent-text transition-colors hover:bg-urgent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <Star
              className={cn('h-4 w-4', isFavourite(urgentPhrase.id) && 'fill-current')}
              aria-hidden="true"
            />
          </button>
        </div>
      )}

      {/* Pinned Favourites Strip */}
      {favouriteItems.length > 0 && (
        <div className="space-y-2 rounded-lg border border-border/80 bg-muted/30 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Star className="h-3.5 w-3.5 fill-primary text-primary-text" aria-hidden="true" />
              <span>Pinned Favourites</span>
            </p>
            <span className="text-xs text-muted-foreground tabular">{favouriteItems.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {favouriteItems.map(item => {
              const isSelected = activePhraseLabel === item.label;
              return (
                <div
                  key={`fav-${item.id}`}
                  className={cn(
                    'inline-flex max-w-full items-stretch overflow-hidden rounded-md border transition-colors',
                    item.urgent
                      ? 'border-urgent/55 bg-urgent/10 text-urgent-text'
                      : isSelected
                        ? 'border-primary bg-accent/70 text-foreground ring-1 ring-primary/30'
                        : 'border-input bg-card text-foreground hover:border-primary/60'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPhrase(item.label)}
                    aria-pressed={isSelected}
                    className="inline-flex min-h-[44px] max-w-[220px] items-center px-3 py-1.5 text-left text-xs font-semibold leading-snug break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span className="truncate">{item.label}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavourite(item.id)}
                    aria-label={`Unpin ${item.label} from favourites`}
                    className="inline-flex min-h-[44px] w-11 shrink-0 items-center justify-center border-l border-border/60 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Core Responses Group */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground">Core responses</p>
        <div className="grid grid-cols-2 gap-2.5">
          {corePhrases.map(phrase => {
            const Icon = PHRASE_META[phrase.id]?.icon ?? Hand;
            const isSelected = activePhraseLabel === phrase.label;
            const pinned = isFavourite(phrase.id);
            return (
              <div
                key={phrase.id}
                className={cn(
                  'relative rounded-lg border transition-[background-color,border-color,box-shadow] duration-150 ease-out',
                  isSelected
                    ? 'border-primary bg-accent/65 text-foreground ring-1 ring-primary/35 shadow-xs'
                    : 'border-input bg-background/60 text-foreground hover:border-primary/60 hover:bg-accent/35'
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectPhrase(phrase.label)}
                  aria-pressed={isSelected}
                  className="group flex min-h-[72px] w-full flex-col justify-between rounded-lg p-3 pr-11 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.985]"
                >
                  <div className="flex items-center gap-2">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isSelected
                          ? 'text-primary-text'
                          : 'text-muted-foreground group-hover:text-primary-text'
                      )}
                      aria-hidden="true"
                    />
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                    )}
                  </div>
                  <span className="mt-2 font-heading text-sm font-semibold leading-snug">
                    {phrase.label}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavourite(phrase.id)}
                  aria-pressed={pinned}
                  aria-label={
                    pinned
                      ? `Unpin ${phrase.label} from favourites`
                      : `Pin ${phrase.label} to favourites`
                  }
                  className={cn(
                    'absolute right-0.5 top-0.5 inline-flex h-11 w-11 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    pinned
                      ? 'text-primary-text'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Star className={cn('h-4 w-4', pinned && 'fill-current')} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Needs & Action Control Group */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground">Needs &amp; actions</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {needPhrases.map(phrase => {
            const Icon = PHRASE_META[phrase.id]?.icon ?? MessageSquareHeart;
            const isSelected = activePhraseLabel === phrase.label;
            const pinned = isFavourite(phrase.id);
            return (
              <div
                key={phrase.id}
                className={cn(
                  'relative rounded-lg border transition-[background-color,border-color,box-shadow] duration-150 ease-out',
                  isSelected
                    ? 'border-primary bg-accent/65 text-foreground ring-1 ring-primary/35 shadow-xs'
                    : 'border-input bg-background/60 text-foreground hover:border-primary/60 hover:bg-accent/35'
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelectPhrase(phrase.label)}
                  aria-pressed={isSelected}
                  className="group flex min-h-[70px] w-full flex-col justify-between rounded-lg p-2.5 pr-11 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.985]"
                >
                  <div className="flex items-center gap-1.5">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isSelected
                          ? 'text-primary-text'
                          : 'text-muted-foreground group-hover:text-primary-text'
                      )}
                      aria-hidden="true"
                    />
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                    )}
                  </div>
                  <span className="mt-2 font-heading text-sm font-semibold leading-tight">
                    {phrase.label}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavourite(phrase.id)}
                  aria-pressed={pinned}
                  aria-label={
                    pinned
                      ? `Unpin ${phrase.label} from favourites`
                      : `Pin ${phrase.label} to favourites`
                  }
                  className={cn(
                    'absolute right-0.5 top-0.5 inline-flex h-11 w-11 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    pinned
                      ? 'text-primary-text'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Star className={cn('h-4 w-4', pinned && 'fill-current')} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Saved Phrases & Categories */}
      <div className="space-y-2.5 border-t border-border/70 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <p className="text-xs font-semibold text-foreground">Custom Phrases</p>
            <span className="text-xs text-muted-foreground tabular">{customPhrases.length}</span>
          </div>
          <Button
            type="button"
            variant={isAddingCustom ? 'secondary' : 'outline'}
            size="md"
            onClick={() => {
              setIsAddingCustom(prev => !prev);
              setFormFeedback(null);
            }}
            aria-expanded={isAddingCustom}
            className="px-3 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isAddingCustom ? 'Close form' : 'Add phrase'}</span>
          </Button>
        </div>

        {/* Non-blocking Undo banner after phrase removal */}
        {lastDeleted && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-foreground"
          >
            <span className="min-w-0 truncate">
              Deleted <strong>{lastDeleted.phrase.label}</strong>.
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={onUndoDelete}
                className="px-2.5 text-xs"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>Undo</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={onDismissUndo}
                aria-label="Dismiss undo notification"
                className="px-2.5 text-xs text-muted-foreground"
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {/* Inline Add Custom Phrase Form */}
        {isAddingCustom && (
          <form
            onSubmit={handleAddSubmit}
            onKeyDown={handleAddKeyDown}
            className="space-y-2.5 rounded-lg border border-border bg-muted/35 p-3 motion-safe:animate-panel-enter"
          >
            <div className="space-y-1">
              <label
                htmlFor="new-custom-phrase-text"
                className="block text-xs font-medium text-foreground"
              >
                New custom phrase
              </label>
              <Input
                id="new-custom-phrase-text"
                type="text"
                maxLength={MAX_CUSTOM_PHRASE_LENGTH}
                value={newLabel}
                onChange={e => {
                  setNewLabel(e.target.value);
                  if (formFeedback) setFormFeedback(null);
                }}
                placeholder="e.g. Please speak a little slower"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-custom-phrase-category"
                className="block text-xs font-medium text-foreground"
              >
                Category
              </label>
              <Select
                id="new-custom-phrase-category"
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as PhraseCategory)}
                options={CATEGORY_SELECT_OPTIONS}
              />
            </div>

            {formFeedback && (
              <p role="status" className="text-xs font-medium text-urgent-text">
                {formFeedback}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => {
                  setIsAddingCustom(false);
                  setFormFeedback(null);
                }}
                className="px-3 text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" size="md" className="px-3.5 text-xs">
                Save Phrase
              </Button>
            </div>
          </form>
        )}

        {/* Category Filters */}
        {customPhrases.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter custom phrases by category">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              aria-pressed={activeCategory === 'all'}
              className={cn(
                'inline-flex min-h-[44px] items-center rounded-md border px-2.5 text-xs font-medium transition-colors',
                activeCategory === 'all'
                  ? 'border-primary bg-accent/70 text-foreground'
                  : 'border-border bg-background/60 text-muted-foreground hover:text-foreground'
              )}
            >
              All ({customPhrases.length})
            </button>
            {PHRASE_CATEGORIES.map(cat => {
              const count = customPhrases.filter(p => p.category === cat.id).length;
              if (count === 0) return null;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex min-h-[44px] items-center rounded-md border px-2.5 text-xs font-medium transition-colors',
                    active
                      ? 'border-primary bg-accent/70 text-foreground'
                      : 'border-border bg-background/60 text-muted-foreground hover:text-foreground'
                  )}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Saved Custom Phrases List */}
        {customPhrases.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-3 py-3 text-center text-xs text-muted-foreground">
            Save personal phrases organized by category for quick speaking or Sentence Composer use.
          </p>
        ) : filteredCustomPhrases.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-3 py-3 text-center text-xs text-muted-foreground">
            No custom phrases in {CATEGORY_LABEL_MAP[activeCategory as PhraseCategory]}.
          </p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto scrollbar-thin pr-0.5">
            {filteredCustomPhrases.map(phrase => {
              const isSelected = activePhraseLabel === phrase.label;
              const pinned = isFavourite(phrase.id);
              const isEditing = editingId === phrase.id;

              if (isEditing) {
                return (
                  <li
                    key={phrase.id}
                    className="rounded-lg border border-primary/45 bg-muted/35 p-3"
                  >
                    <form
                      onSubmit={e => handleSaveEdit(e, phrase.id)}
                      onKeyDown={e => {
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      className="space-y-2"
                    >
                      <div className="space-y-1">
                        <label
                          htmlFor={`edit-phrase-text-${phrase.id}`}
                          className="block text-xs font-medium text-foreground"
                        >
                          Edit phrase text
                        </label>
                        <Input
                          id={`edit-phrase-text-${phrase.id}`}
                          type="text"
                          maxLength={MAX_CUSTOM_PHRASE_LENGTH}
                          value={editLabel}
                          onChange={e => {
                            setEditLabel(e.target.value);
                            if (editError) setEditError(null);
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor={`edit-phrase-cat-${phrase.id}`}
                          className="block text-xs font-medium text-foreground"
                        >
                          Category
                        </label>
                        <Select
                          id={`edit-phrase-cat-${phrase.id}`}
                          value={editCategory}
                          onChange={e => setEditCategory(e.target.value as PhraseCategory)}
                          options={CATEGORY_SELECT_OPTIONS}
                        />
                      </div>
                      {editError && (
                        <p role="status" className="text-xs font-medium text-urgent-text">
                          {editError}
                        </p>
                      )}
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="md"
                          onClick={cancelEdit}
                          className="px-3 text-xs"
                        >
                          Cancel
                        </Button>
                        <Button type="submit" variant="default" size="md" className="px-3 text-xs">
                          Save Changes
                        </Button>
                      </div>
                    </form>
                  </li>
                );
              }

              return (
                <li
                  key={phrase.id}
                  className={cn(
                    'overflow-hidden rounded-lg border transition-colors',
                    isSelected
                      ? 'border-primary bg-accent/65 ring-1 ring-primary/30'
                      : 'border-input bg-background/60 hover:border-primary/50'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectPhrase(phrase.label)}
                    aria-pressed={isSelected}
                    className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1 break-words font-heading text-sm font-semibold leading-snug text-foreground">
                      {phrase.label}
                    </span>
                    {isSelected && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    )}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border/50 bg-muted/20 px-2.5 py-1">
                    <Badge variant={phrase.category === 'urgent' ? 'destructive' : 'muted'}>
                      {CATEGORY_LABEL_MAP[phrase.category]}
                    </Badge>

                    <div className="flex items-center">
                      {onAppendToComposer && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => onAppendToComposer(phrase.label)}
                          aria-label={`Add ${phrase.label} to Sentence Composer`}
                          title="Add to Sentence Composer without speaking"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onToggleFavourite(phrase.id)}
                        aria-pressed={pinned}
                        aria-label={
                          pinned
                            ? `Unpin ${phrase.label} from favourites`
                            : `Pin ${phrase.label} to favourites`
                        }
                        className={pinned ? 'text-primary-text' : 'text-muted-foreground hover:text-foreground'}
                      >
                        <Star className={cn('h-4 w-4', pinned && 'fill-current')} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => startEdit(phrase)}
                        aria-label={`Edit ${phrase.label}`}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onDeleteCustomPhrase(phrase.id)}
                        aria-label={`Delete ${phrase.label}`}
                        className="text-muted-foreground hover:text-urgent-text"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Quick Say-Once Phrase Input */}
      <form onSubmit={handleOneOffSubmit} className="space-y-1.5 border-t border-border/70 pt-3">
        <label
          htmlFor="custom-phrase-input"
          className="block text-xs font-medium text-foreground"
        >
          Type a phrase to speak or save
        </label>
        <div className="flex flex-wrap gap-2">
          <Input
            id="custom-phrase-input"
            type="text"
            maxLength={MAX_CUSTOM_PHRASE_LENGTH}
            value={oneOffPhrase}
            onChange={e => {
              setOneOffPhrase(e.target.value);
              if (formFeedback) setFormFeedback(null);
            }}
            placeholder="Type any phrase…"
            className="min-w-[160px] flex-1"
          />
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={!oneOffPhrase.trim()}
              onClick={handleQuickSaveFromInput}
              aria-label="Save typed phrase to custom phrases"
              className="px-3"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Save</span>
            </Button>
            <Button
              type="submit"
              variant="default"
              size="md"
              disabled={!oneOffPhrase.trim()}
              aria-label="Speak typed phrase now"
              className="px-3.5"
            >
              <Send className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Send</span>
            </Button>
          </div>
        </div>
        {!isAddingCustom && formFeedback && (
          <p role="status" className="text-xs font-medium text-urgent-text">
            {formFeedback}
          </p>
        )}
      </form>
    </section>
  );
}
