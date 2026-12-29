import { useMemo, useState } from 'react';
import { AlertTriangle, Bookmark, Mic, Search } from 'lucide-react';
import { useCatalog } from '../data/loader';
import { filterWeakSpotQuestions } from '../utils/qaEngine';
import { QuestionCard } from '../components/QuestionCard';
import { LoadErrorCard, QuestionListSkeleton } from '../components/LoadingSkeleton';
import type { QuestionItem } from '../types/qa';

interface SavedViewProps {
  savedIds: ReadonlySet<string>;
  weakSpotIds: ReadonlySet<string>;
  learnedIds: ReadonlySet<string>;
  onToggleLearned: (id: string) => void;
  onToggleSaved: (id: string) => void;
  onRemoveWeakSpot: (id: string) => void;
  onDrillWeakSpots: () => void;
  onNavigate: (path: string) => void;
  onNotify: (msg: string) => void;
}

type QueueTab = 'saved' | 'weak';

export function SavedView({
  savedIds,
  weakSpotIds,
  learnedIds,
  onToggleLearned,
  onToggleSaved,
  onRemoveWeakSpot,
  onDrillWeakSpots,
  onNavigate,
  onNotify,
}: SavedViewProps) {
  const { catalog, loading, error, retry } = useCatalog(true);
  const [activeTab, setActiveTab] = useState<QueueTab>('saved');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const savedQuestions = useMemo(() => {
    if (!catalog) return [];
    const out: QuestionItem[] = [];
    for (const id of savedIds) {
      const q = catalog.QUESTION_MAP.get(id);
      if (q) out.push(q);
    }
    return out;
  }, [catalog, savedIds]);

  const weakSpotQuestions = useMemo(() => {
    if (!catalog) return [];
    return filterWeakSpotQuestions(catalog.ALL_QUESTIONS, weakSpotIds, query);
  }, [catalog, weakSpotIds, query]);

  const filteredSaved = useMemo(() => {
    const clean = query.toLowerCase().trim();
    if (!clean) return savedQuestions;
    return savedQuestions.filter((q) =>
      `${q.question} ${q.answer} ${q.topicSlug}`.toLowerCase().includes(clean)
    );
  }, [savedQuestions, query]);

  const activeItems = activeTab === 'saved' ? filteredSaved : weakSpotQuestions;
  const activeTotalCount = activeTab === 'saved' ? savedIds.size : weakSpotIds.size;

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[var(--brand-1)] mb-1">
            Spaced-Repetition Revision Queue
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink-1)]">
            Saved &amp; Weak Spots
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-[var(--ink-2)] max-w-[62ch]">
            Questions you bookmarked or marked as Needs Polish / Missed during mock interviews.
            Persisted locally in your browser.
          </p>
        </div>

        {weakSpotIds.size > 0 && (
          <button
            type="button"
            onClick={onDrillWeakSpots}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--accent-crimson)] text-white text-sm font-semibold hover:opacity-92 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>Drill Weak Spots in Mock Mode ({weakSpotIds.size})</span>
          </button>
        )}
      </header>

      {/* Queue Tabs */}
      <div
        role="tablist"
        aria-label="Revision queue tabs"
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--divider)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'saved'}
          onClick={() => setActiveTab('saved')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'saved'
              ? 'bg-[var(--surface-elv)] text-[var(--ink-1)] shadow-sm'
              : 'text-[var(--ink-2)] hover:text-[var(--ink-1)]'
          }`}
        >
          <Bookmark className="w-4 h-4 text-[var(--brand-1)]" aria-hidden="true" />
          <span>Saved for Revision</span>
          <span className="font-mono tabular-nums text-xs text-[var(--ink-3)]">
            ({savedIds.size})
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'weak'}
          onClick={() => setActiveTab('weak')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'weak'
              ? 'bg-[var(--surface-elv)] text-[var(--ink-1)] shadow-sm'
              : 'text-[var(--ink-2)] hover:text-[var(--ink-1)]'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-[var(--accent-crimson)]" aria-hidden="true" />
          <span>Weak Spots</span>
          <span className="font-mono tabular-nums text-xs text-[var(--ink-3)]">
            ({weakSpotIds.size})
          </span>
        </button>
      </div>

      {error ? (
        <LoadErrorCard message={error} onRetry={retry} />
      ) : loading || !catalog ? (
        <QuestionListSkeleton rows={4} label="Loading revision queue…" />
      ) : activeTotalCount === 0 ? (
        <div className="rounded-2xl bg-[var(--surface-elv)] border border-[var(--divider)] py-14 px-6 text-center">
          <div
            className={`w-11 h-11 rounded-xl inline-flex items-center justify-center mx-auto ${
              activeTab === 'weak'
                ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                : 'bg-[var(--surface-soft)] border border-[var(--divider)] text-[var(--ink-3)]'
            }`}
          >
            {activeTab === 'weak' ? (
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Bookmark className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <h2 className="mt-4 font-display text-base font-bold text-[var(--ink-1)]">
            {activeTab === 'weak' ? 'No weak spots flagged yet' : 'No saved questions yet'}
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-2)] max-w-md mx-auto">
            {activeTab === 'weak'
              ? 'Run a timed Mock Interview loop and grade questions as Needs Polish or Missed to automatically build your spaced-repetition queue.'
              : 'Open any question in a topic or mock interview and click “Save for review” to build your personal revision shortlist.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/mock')}
              className="h-10 px-4 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold hover:bg-[var(--brand-2)] transition-colors cursor-pointer"
            >
              Start Mock Interview
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="h-10 px-4 rounded-lg bg-[var(--surface-soft)] border border-[var(--divider)] text-[var(--ink-1)] text-sm font-semibold hover:border-[var(--brand-1)] transition-colors cursor-pointer"
            >
              Browse Topics
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search
                className="w-4 h-4 text-[var(--ink-3)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeTab === 'weak'
                    ? 'Filter weak spots...'
                    : 'Filter saved questions...'
                }
                aria-label="Filter queue questions"
                className="w-full h-10 pl-9 pr-3 rounded-lg bg-[var(--surface-elv)] border border-[var(--divider)] text-sm text-[var(--ink-1)] placeholder:text-[var(--ink-3)] focus:border-[var(--brand-1)] focus:outline-none"
              />
            </div>

            {activeTab === 'weak' && (
              <p className="text-xs text-[var(--ink-3)]">
                Mark a question <strong className="text-[var(--accent-emerald)]">Nailed It</strong> in Mock Mode to graduate it out.
              </p>
            )}
          </div>

          <div className="space-y-3" data-testid={activeTab === 'weak' ? 'weak-spots-list' : 'saved-question-list'}>
            {activeItems.map((item, idx) => (
              <QuestionCard
                key={item.id}
                item={item}
                indexNumber={idx + 1}
                isExpanded={expandedIds.has(item.id)}
                isLearned={learnedIds.has(item.id)}
                isSaved={savedIds.has(item.id)}
                isWeakSpot={weakSpotIds.has(item.id)}
                followUps={catalog.getFollowUpsForQuestion(item)}
                showTopicLabel={true}
                onToggleExpand={handleToggleExpand}
                onToggleLearned={onToggleLearned}
                onToggleSaved={onToggleSaved}
                onRemoveWeakSpot={onRemoveWeakSpot}
                onNotify={onNotify}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
