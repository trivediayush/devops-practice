import { useMemo } from 'react';
import { ArrowRight, Mic, Search } from 'lucide-react';
import {
  EXPERIENCE_COUNTS,
  EXPERIENCE_IDS,
  EXPERIENCE_TRACKS,
  TOPIC_SUMMARIES,
  TOTAL_2026_TRENDS,
  countLearnedInIds,
  countTotalLearned,
} from '../data/metadata';
import { TopicIcon } from '../components/TopicIcon';

interface HomeViewProps {
  learnedIds: ReadonlySet<string>;
  savedCount: number;
  weakSpotCount: number;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

export function HomeView({
  learnedIds,
  savedCount,
  weakSpotCount,
  onNavigate,
  onOpenSearch,
}: HomeViewProps) {
  const overall = useMemo(() => countTotalLearned(learnedIds), [learnedIds]);

  return (
    <div className="space-y-10">
      {/* Vibrant Swiss Technical Grid Hero — renders instantaneously from lightweight metadata */}
      <section className="studio-hero rounded-2xl border border-[var(--divider)] p-6 sm:p-9 shadow-[var(--card-shadow)]">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[var(--brand-1)] mb-2.5">
            DevOps Practice · 2026 Interview Studio
          </p>
          <h1 className="font-display text-[1.85rem] sm:text-[2.6rem] font-extrabold tracking-tight leading-[1.1] text-[var(--ink-1)] text-balance">
            Real DevOps interview questions, structured answers, timed mock loops.
          </h1>
          <p className="mt-3.5 text-[15px] sm:text-[16px] text-[var(--ink-2)] leading-relaxed max-w-[62ch]">
            Master production troubleshooting, Kubernetes &amp; Platform Engineering, and 2026 AI
            infrastructure trends from 1-year fundamentals through 5+ year Senior and Staff loops.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/mock')}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold hover:bg-[var(--brand-2)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>Start Mock Interview</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/experience/3')}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-lg bg-[var(--surface-elv)] border border-[var(--divider)] text-[var(--ink-1)] text-sm font-semibold hover:border-[var(--brand-1)] hover:text-[var(--brand-1)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Browse 1–5+ Yr Tracks</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-lg text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--surface-soft)] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Search all Q&amp;As</span>
            </button>
          </div>
        </div>

        {/* Clean 4-column tabular KPI strip */}
        <div className="mt-8 pt-6 border-t border-[var(--divider)] grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-1)]">
              {overall.total.toLocaleString()}
            </p>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">Questions &amp; Answers</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[var(--accent-violet)]">
              {TOTAL_2026_TRENDS}
            </p>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">2026 Trend Scenarios</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[var(--accent-emerald)]">
              {overall.learned}
              <span className="text-sm font-normal text-[var(--ink-3)] ml-1">
                ({overall.percent}%)
              </span>
            </p>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">Marked as Learned</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[var(--accent-crimson)]">
              {weakSpotCount > 0 ? weakSpotCount : savedCount}
            </p>
            <p className="text-xs text-[var(--ink-3)] mt-0.5">
              {weakSpotCount > 0 ? 'Weak Spots to Drill' : 'Saved for Revision'}
            </p>
          </div>
        </div>
      </section>

      {/* Experience Tracks: 1 Year -> 5+ Years */}
      <section aria-labelledby="exp-tracks-heading">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
          <div>
            <h2
              id="exp-tracks-heading"
              className="font-display text-xl font-bold tracking-tight text-[var(--ink-1)]"
            >
              Practice by Experience Level
            </h2>
            <p className="text-sm text-[var(--ink-2)] mt-0.5">
              1-year junior fundamentals through 5+ year Senior and Staff architecture loops.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/experience/5')}
            className="text-sm font-semibold text-[var(--accent-magenta)] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Jump to 5+ Yr Staff</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
          {EXPERIENCE_TRACKS.map((track) => {
            const prog = countLearnedInIds(EXPERIENCE_IDS[track.years], learnedIds);
            const isSenior = track.years === 5;

            return (
              <button
                key={track.years}
                type="button"
                onClick={() => onNavigate(`/experience/${track.years}`)}
                className="surface-interactive group text-left rounded-xl bg-[var(--surface-elv)] border border-[var(--divider)] p-4 shadow-[var(--card-shadow)] hover:border-[var(--brand-1)] hover:shadow-[var(--card-shadow-hover)] transition-all duration-150 flex flex-col cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-display text-base font-bold transition-colors ${
                      isSenior
                        ? 'text-[var(--accent-magenta)]'
                        : 'text-[var(--ink-1)] group-hover:text-[var(--brand-1)]'
                    }`}
                  >
                    {track.shortLabel}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[var(--ink-3)]">
                    {EXPERIENCE_COUNTS[track.years]} Qs
                  </span>
                </div>
                <p
                  className={`text-xs font-medium mt-0.5 ${
                    isSenior ? 'text-[var(--accent-magenta)]' : 'text-[var(--brand-1)]'
                  }`}
                >
                  {track.tier}
                </p>
                <p className="text-xs text-[var(--ink-2)] leading-relaxed mt-2 line-clamp-3 flex-1">
                  {track.summary}
                </p>
                <div className="mt-4">
                  <div className="h-[3px] w-full rounded-full bg-[var(--divider)] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${prog.percent}%`,
                        backgroundColor: isSenior
                          ? 'var(--accent-magenta)'
                          : prog.percent === 100
                            ? 'var(--accent-emerald)'
                            : 'var(--brand-1)',
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11.5px] font-mono tabular-nums text-[var(--ink-3)]">
                    <span>
                      {prog.learned}/{prog.total} learned
                    </span>
                    <span>{prog.percent}%</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* All 16 Topics Grid */}
      <section aria-labelledby="topics-heading">
        <div className="mb-4">
          <h2
            id="topics-heading"
            className="font-display text-xl font-bold tracking-tight text-[var(--ink-1)]"
          >
            Browse by Topic
          </h2>
          <p className="text-sm text-[var(--ink-2)] mt-0.5">
            {TOPIC_SUMMARIES.length} curated question banks spanning containers, cloud, SRE,
            DevSecOps, platform engineering, and AI infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {TOPIC_SUMMARIES.map((topic) => {
            const prog = countLearnedInIds(topic.questionIds, learnedIds);
            const isAiInfra = topic.slug === 'ai-infra-finops';

            return (
              <button
                key={topic.slug}
                type="button"
                onClick={() => onNavigate(`/topic/${topic.slug}`)}
                className="surface-interactive group text-left rounded-xl bg-[var(--surface-elv)] border border-[var(--divider)] p-5 shadow-[var(--card-shadow)] hover:border-[var(--brand-1)] hover:shadow-[var(--card-shadow-hover)] transition-all duration-150 flex flex-col cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-9 h-9 rounded-lg bg-[var(--surface-soft)] border border-[var(--divider)] inline-flex items-center justify-center transition-colors shrink-0"
                    style={{ color: topic.accent }}
                  >
                    <TopicIcon name={topic.icon} className="w-4 h-4" />
                  </div>
                  {topic.isNew2026 && (
                    <span
                      className="text-xs font-semibold"
                      style={{ color: isAiInfra ? 'var(--accent-magenta)' : 'var(--accent-violet)' }}
                    >
                      New for 2026
                    </span>
                  )}
                </div>

                <h3 className="mt-3.5 font-display text-base font-bold text-[var(--ink-1)] group-hover:text-[var(--brand-1)] transition-colors">
                  {topic.name}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--ink-2)] leading-relaxed flex-1">
                  {topic.blurb}
                </p>

                <div className="mt-4">
                  <div className="h-[3px] w-full rounded-full bg-[var(--divider)] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${prog.percent}%`,
                        backgroundColor:
                          prog.percent === 100 ? 'var(--accent-emerald)' : topic.accent,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--ink-3)] font-mono tabular-nums">
                    <span>
                      {topic.count} Q&amp;As · {topic.trendCount} 2026
                    </span>
                    <span>{prog.percent}% learned</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
