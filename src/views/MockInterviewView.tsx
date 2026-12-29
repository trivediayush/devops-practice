import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Download,
  Eye,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { TOPIC_NAME_MAP, TOPIC_SUMMARIES, getTopicSummary } from '../data/metadata';
import { useCatalog } from '../data/loader';
import {
  computeMockScoreSummary,
  filterByRolePreset,
  filterQuestions,
  formatTimer,
  pickNextLoopQuestion,
  splitAnswerSteps,
  type MockAttempt,
  type MockGrade,
  type MockLoopLength,
  type MockRolePreset,
} from '../utils/qaEngine';
import {
  buildScorecardText,
  downloadScorecardPng,
  downloadScorecardSvg,
} from '../utils/scorecardExport';
import { RichText } from '../components/RichText';
import { QuestionVisuals } from '../components/QuestionVisuals';
import { LoadErrorCard, QuestionListSkeleton } from '../components/LoadingSkeleton';
import type { Difficulty, ExperienceYear, QuestionItem } from '../types/qa';

interface MockInterviewViewProps {
  learnedIds: ReadonlySet<string>;
  savedIds: ReadonlySet<string>;
  weakSpotIds: ReadonlySet<string>;
  initialPreset?: MockRolePreset;
  onGradeQuestion: (id: string, grade: MockGrade) => void;
  onToggleSaved: (id: string) => void;
  onReviewMissed: () => void;
  onNotify: (msg: string) => void;
}

const LOOP_LENGTH_OPTIONS: Array<{ value: MockLoopLength; label: string; desc: string }> = [
  { value: 5, label: '5 Qs Quick Drill', desc: '~8 min warm-up' },
  { value: 10, label: '10 Qs Full Round', desc: '~15 min loop' },
  { value: 0, label: 'Endless Practice', desc: 'Open-ended' },
];

const ROLE_PRESET_OPTIONS: Array<{ value: MockRolePreset; label: string; desc: string }> = [
  { value: 'junior-1-2', label: 'Junior 1–2 Yrs', desc: 'Linux, Docker, CI/CD, basic K8s' },
  { value: 'mid-k8s-cloud-3', label: 'Mid K8s/Cloud 3 Yrs', desc: 'EKS, Karpenter, Terraform, AWS' },
  { value: 'senior-sre-4-5', label: 'Senior/Staff SRE 4–5+ Yrs', desc: 'Scale, failover, AI-Infra, SLOs' },
  { value: 'weak-spots', label: 'Weak Spots Only', desc: 'Spaced-repetition drill' },
  { value: 'custom', label: 'Custom Topic Filter', desc: 'Pick topic, year & level' },
];

type SessionStage = 'setup' | 'active' | 'summary';

export function MockInterviewView({
  learnedIds,
  savedIds,
  weakSpotIds,
  initialPreset = 'mid-k8s-cloud-3',
  onGradeQuestion,
  onToggleSaved,
  onReviewMissed,
  onNotify,
}: MockInterviewViewProps) {
  const { catalog, loading, error, retry } = useCatalog(true);

  const [stage, setStage] = useState<SessionStage>('setup');
  const [loopLength, setLoopLength] = useState<MockLoopLength>(5);
  const [rolePreset, setRolePreset] = useState<MockRolePreset>(initialPreset);

  // Custom filter controls (active when rolePreset === 'custom')
  const [topicSlug, setTopicSlug] = useState<string>('all');
  const [experienceYears, setExperienceYears] = useState<ExperienceYear | 'all'>('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [only2026, setOnly2026] = useState(false);

  // Active loop state
  const [current, setCurrent] = useState<QuestionItem | null>(null);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [attempts, setAttempts] = useState<MockAttempt[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [openFollowUps, setOpenFollowUps] = useState<Record<number, boolean>>({});
  const [showFollowUpsPanel, setShowFollowUpsPanel] = useState(false);

  useEffect(() => {
    if (initialPreset === 'weak-spots') {
      setRolePreset('weak-spots');
    }
  }, [initialPreset]);

  const pool = useMemo(() => {
    if (!catalog) return [];
    if (rolePreset === 'custom') {
      return filterQuestions(
        catalog.ALL_QUESTIONS,
        {
          query: '',
          topicSlug,
          experienceYears,
          difficulty,
          only2026,
          onlyUnlearned: false,
        },
        learnedIds
      );
    }
    return filterByRolePreset(catalog.ALL_QUESTIONS, rolePreset, weakSpotIds);
  }, [catalog, rolePreset, topicSlug, experienceYears, difficulty, only2026, learnedIds, weakSpotIds]);

  // Live per-question stopwatch
  useEffect(() => {
    if (stage !== 'active' || !timerRunning || !current) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stage, timerRunning, current]);

  const activeRoleLabel = useMemo(() => {
    const found = ROLE_PRESET_OPTIONS.find((r) => r.value === rolePreset);
    if (rolePreset === 'custom' && topicSlug !== 'all') {
      return `Custom · ${TOPIC_NAME_MAP.get(topicSlug) ?? topicSlug}`;
    }
    return found?.label ?? 'Custom Loop';
  }, [rolePreset, topicSlug]);

  const startLoop = (overridePreset?: MockRolePreset) => {
    if (!catalog) return;
    const presetToUse = overridePreset ?? rolePreset;
    if (overridePreset) setRolePreset(overridePreset);

    const activePool =
      presetToUse === 'custom'
        ? filterQuestions(
            catalog.ALL_QUESTIONS,
            { query: '', topicSlug, experienceYears, difficulty, only2026, onlyUnlearned: false },
            learnedIds
          )
        : filterByRolePreset(catalog.ALL_QUESTIONS, presetToUse, weakSpotIds);

    const first = pickNextLoopQuestion(activePool, new Set());
    if (!first) {
      onNotify(
        presetToUse === 'weak-spots'
          ? 'No weak spots queued yet. Pick another preset to start!'
          : 'No questions match that filter combination.'
      );
      return;
    }

    setAttempts([]);
    setSeenIds(new Set([first.id]));
    setCurrent(first);
    setRevealed(false);
    setShowFollowUpsPanel(false);
    setOpenFollowUps({});
    setSeconds(0);
    setTimerRunning(true);
    setStage('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleReveal = () => {
    setRevealed(true);
    setTimerRunning(false);
  };

  const handleGrade = (grade: MockGrade) => {
    if (!current) return;
    onGradeQuestion(current.id, grade);

    const nextAttempts: MockAttempt[] = [
      ...attempts,
      {
        questionId: current.id,
        topicSlug: current.topicSlug,
        question: current.question,
        grade,
        seconds,
      },
    ];
    setAttempts(nextAttempts);

    // If fixed loop reached target length, finish and show Readiness Scorecard
    if (loopLength > 0 && nextAttempts.length >= loopLength) {
      setTimerRunning(false);
      setStage('summary');
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const nextSeen = new Set(seenIds);
    nextSeen.add(current.id);
    const nextQ = pickNextLoopQuestion(pool, nextSeen);
    setSeenIds(nextSeen);
    setCurrent(nextQ);
    setRevealed(false);
    setShowFollowUpsPanel(false);
    setOpenFollowUps({});
    setSeconds(0);
    setTimerRunning(Boolean(nextQ));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleFinishEarly = () => {
    setTimerRunning(false);
    if (attempts.length > 0) {
      setStage('summary');
    } else {
      setStage('setup');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCopySnippet = (snippet: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(snippet).then(
        () => onNotify(`Copied: ${snippet.slice(0, 36)}${snippet.length > 36 ? '…' : ''}`),
        () => onNotify('Clipboard unavailable')
      );
    }
  };

  const summary = useMemo(() => computeMockScoreSummary(attempts), [attempts]);

  const handleCopyScorecard = () => {
    const text = buildScorecardText(summary, activeRoleLabel);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(
        () => onNotify('Copied readiness scorecard summary'),
        () => onNotify('Clipboard unavailable')
      );
    }
  };

  const handleDownloadPng = async () => {
    const ok = await downloadScorecardPng(summary, activeRoleLabel);
    onNotify(ok ? 'Downloaded PNG scorecard' : 'Downloaded SVG scorecard');
  };

  const topic = current ? getTopicSummary(current.topicSlug) : undefined;
  const steps = useMemo(() => (current ? splitAnswerSteps(current.answer) : []), [current]);
  const followUps = useMemo(
    () => (current && catalog ? catalog.getFollowUpsForQuestion(current) : []),
    [current, catalog]
  );

  const questionNumber = attempts.length + 1;
  const isSaved = current ? savedIds.has(current.id) : false;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[var(--brand-1)] mb-1">
            Structured Mock Interview Loops
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink-1)]">
            Mock Interview Simulator
          </h1>
          <p className="mt-1 text-sm sm:text-[15px] text-[var(--ink-2)] max-w-[64ch]">
            Run timed 5- or 10-question interview rounds, grade your spoken answer, track weak
            spots automatically, and export your Readiness Scorecard.
          </p>
        </div>

        {stage === 'active' && (
          <button
            type="button"
            onClick={handleFinishEarly}
            className="h-9 px-3.5 rounded-lg border border-[var(--divider)] bg-[var(--surface-elv)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:border-[var(--ink-3)] transition-colors cursor-pointer"
          >
            {attempts.length > 0 ? 'End Loop & View Scorecard' : 'Change Setup'}
          </button>
        )}
      </header>

      {error ? (
        <LoadErrorCard message={error} onRetry={retry} />
      ) : loading || !catalog ? (
        <QuestionListSkeleton rows={3} label="Preparing mock interview simulator…" />
      ) : stage === 'setup' ? (
        /* ============================ SETUP BAR ============================ */
        <section
          aria-label="Mock interview session setup"
          className="rounded-2xl bg-[var(--surface-elv)] border border-[var(--divider)] p-6 sm:p-8 shadow-[var(--card-shadow)] space-y-7"
        >
          {/* Loop Length */}
          <div>
            <p className="text-xs font-semibold text-[var(--ink-3)] mb-3">
              1. Choose loop length
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {LOOP_LENGTH_OPTIONS.map((opt) => {
                const active = loopLength === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLoopLength(opt.value)}
                    aria-pressed={active}
                    className={`text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-soft)] border-[var(--brand-1)] text-[var(--ink-1)]'
                        : 'bg-[var(--surface-bg)] border-[var(--divider)] text-[var(--ink-2)] hover:border-[var(--ink-3)]'
                    }`}
                  >
                    <p className={`font-display text-sm font-bold ${active ? 'text-[var(--brand-1)]' : 'text-[var(--ink-1)]'}`}>
                      {opt.label}
                    </p>
                    <p className="text-xs text-[var(--ink-3)] mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Preset */}
          <div>
            <p className="text-xs font-semibold text-[var(--ink-3)] mb-3">
              2. Pick your role preset or filter
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ROLE_PRESET_OPTIONS.map((opt) => {
                const active = rolePreset === opt.value;
                const isWeak = opt.value === 'weak-spots';
                const isSenior = opt.value === 'senior-sre-4-5';
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRolePreset(opt.value)}
                    aria-pressed={active}
                    className={`text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? isWeak
                          ? 'bg-[var(--accent-crimson-soft)] border-[var(--accent-crimson)]'
                          : isSenior
                            ? 'bg-[var(--accent-magenta-soft)] border-[var(--accent-magenta)]'
                            : 'bg-[var(--accent-violet-soft)] border-[var(--accent-violet)]'
                        : 'bg-[var(--surface-bg)] border-[var(--divider)] hover:border-[var(--ink-3)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-display text-sm font-bold"
                        style={{
                          color: active
                            ? isWeak
                              ? 'var(--accent-crimson)'
                              : isSenior
                                ? 'var(--accent-magenta)'
                                : 'var(--accent-violet)'
                            : 'var(--ink-1)',
                        }}
                      >
                        {opt.label}
                      </span>
                      {isWeak && (
                        <span className="text-xs font-mono tabular-nums font-semibold text-[var(--accent-crimson)]">
                          {weakSpotIds.size}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--ink-3)] mt-0.5">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Filter Controls */}
          {rolePreset === 'custom' && (
            <div className="rounded-xl bg-[var(--surface-alt)] border border-[var(--divider)] p-4 flex flex-wrap items-center gap-2.5">
              <select
                value={topicSlug}
                onChange={(e) => setTopicSlug(e.target.value)}
                aria-label="Mock topic filter"
                className="h-10 px-3 rounded-lg bg-[var(--surface-elv)] border border-[var(--divider)] text-sm text-[var(--ink-1)] focus:border-[var(--brand-1)] focus:outline-none cursor-pointer flex-1 min-w-[160px]"
              >
                <option value="all">All Topics ({TOPIC_SUMMARIES.length})</option>
                {TOPIC_SUMMARIES.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                value={String(experienceYears)}
                onChange={(e) =>
                  setExperienceYears(
                    e.target.value === 'all' ? 'all' : (Number(e.target.value) as ExperienceYear)
                  )
                }
                aria-label="Mock experience year filter"
                className="h-10 px-3 rounded-lg bg-[var(--surface-elv)] border border-[var(--divider)] text-sm text-[var(--ink-1)] focus:border-[var(--brand-1)] focus:outline-none cursor-pointer min-w-[140px]"
              >
                <option value="all">All Years (1–5+)</option>
                <option value="1">1 Year</option>
                <option value="2">2 Years</option>
                <option value="3">3 Years</option>
                <option value="4">4 Years</option>
                <option value="5">5+ Years (Staff)</option>
              </select>

              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty | 'all')}
                aria-label="Mock difficulty filter"
                className="h-10 px-3 rounded-lg bg-[var(--surface-elv)] border border-[var(--divider)] text-sm text-[var(--ink-1)] focus:border-[var(--brand-1)] focus:outline-none cursor-pointer min-w-[130px]"
              >
                <option value="all">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <button
                type="button"
                onClick={() => setOnly2026((v) => !v)}
                aria-pressed={only2026}
                className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  only2026
                    ? 'bg-[var(--accent-violet)] text-white border-[var(--accent-violet)]'
                    : 'bg-[var(--surface-elv)] text-[var(--ink-2)] border-[var(--divider)] hover:border-[var(--accent-violet)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>2026 Trends</span>
              </button>
            </div>
          )}

          {/* Start CTA Bar */}
          <div className="pt-4 border-t border-[var(--divider)] flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[var(--ink-2)]">
              <strong className="font-mono tabular-nums text-[var(--ink-1)]">{pool.length}</strong>{' '}
              questions ready in <strong className="text-[var(--ink-1)]">{activeRoleLabel}</strong>
            </p>
            <button
              type="button"
              onClick={() => startLoop()}
              disabled={pool.length === 0}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold hover:bg-[var(--brand-2)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>
                {loopLength > 0 ? `Start ${loopLength}-Question Loop` : 'Start Endless Practice'}
              </span>
            </button>
          </div>
        </section>
      ) : stage === 'summary' ? (
        /* ============================ READINESS SCORECARD ============================ */
        <section
          aria-label="Mock interview readiness scorecard"
          className="rounded-2xl bg-[var(--surface-elv)] border border-[var(--divider)] p-6 sm:p-8 shadow-[var(--card-shadow)] space-y-7"
          data-testid="mock-scorecard"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--brand-1)] mb-2">
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>{activeRoleLabel} · Loop Complete</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--ink-1)]">
                {summary.weightedScore % 1 === 0
                  ? summary.weightedScore
                  : summary.weightedScore.toFixed(1)}{' '}
                / {summary.total} — {summary.verdict}
              </h2>
              <p className="mt-1.5 text-sm text-[var(--ink-2)]">
                Readiness score <strong className="font-mono tabular-nums">{summary.scorePercent}%</strong> · Average{' '}
                <strong className="font-mono tabular-nums">{formatTimer(summary.averageSeconds)}</strong> per question
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyScorecard}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-[var(--surface-soft)] border border-[var(--divider)] text-xs font-semibold text-[var(--ink-1)] hover:border-[var(--brand-1)] transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Summary</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-[var(--ink-1)] text-white text-xs font-semibold hover:bg-[var(--brand-1)] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download PNG Card</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadScorecardSvg(summary, activeRoleLabel);
                  onNotify('Downloaded SVG scorecard');
                }}
                className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-[var(--divider)] text-xs font-semibold text-[var(--ink-2)] hover:text-[var(--ink-1)] cursor-pointer"
              >
                <span>SVG</span>
              </button>
            </div>
          </div>

          {/* 3-stat grading strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[var(--accent-emerald-soft)] p-4">
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-emerald)]">
                {summary.nailed}
              </p>
              <p className="text-xs font-semibold text-[var(--ink-2)] mt-0.5">Nailed It</p>
            </div>
            <div className="rounded-xl bg-[var(--accent-violet-soft)] p-4">
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-violet)]">
                {summary.polish}
              </p>
              <p className="text-xs font-semibold text-[var(--ink-2)] mt-0.5">Needs Polish</p>
            </div>
            <div className="rounded-xl bg-[var(--accent-crimson-soft)] p-4">
              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-crimson)]">
                {summary.missed}
              </p>
              <p className="text-xs font-semibold text-[var(--ink-2)] mt-0.5">Missed</p>
            </div>
          </div>

          {/* Topic Breakdown Bars */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[var(--ink-1)]">
              Per-Topic Breakdown
            </h3>
            <div className="space-y-2.5">
              {summary.topicBreakdown.map((row) => {
                const barColor =
                  row.scorePercent >= 75
                    ? 'var(--accent-emerald)'
                    : row.scorePercent >= 50
                      ? 'var(--accent-violet)'
                      : 'var(--accent-crimson)';
                return (
                  <div key={row.topicSlug} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--ink-1)]">
                        {TOPIC_NAME_MAP.get(row.topicSlug) ?? row.topicSlug}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--ink-2)]">
                        {row.nailed}/{row.total} nailed · {row.scorePercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--surface-soft)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${row.scorePercent}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Next Actions */}
          <div className="pt-5 border-t border-[var(--divider)] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startLoop()}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold hover:bg-[var(--brand-2)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Run Another Loop</span>
            </button>

            {summary.missedIds.length > 0 && (
              <button
                type="button"
                onClick={onReviewMissed}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>Review Missed Questions ({summary.missedIds.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setStage('setup')}
              className="inline-flex items-center h-11 px-4 rounded-lg border border-[var(--divider)] text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] cursor-pointer"
            >
              Change Settings
            </button>
          </div>
        </section>
      ) : !current ? (
        <div className="rounded-2xl bg-[var(--surface-elv)] border border-[var(--divider)] p-12 text-center">
          <p className="text-base font-semibold text-[var(--ink-1)]">No questions left in pool</p>
          <button
            type="button"
            onClick={() => setStage('setup')}
            className="mt-4 h-10 px-4 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold cursor-pointer"
          >
            Back to Setup
          </button>
        </div>
      ) : (
        /* ============================ ACTIVE LOOP STAGE ============================ */
        <section
          aria-label="Current interview question"
          className="rounded-2xl bg-[var(--surface-elv)] border border-[var(--divider)] p-6 sm:p-8 shadow-[var(--card-shadow)]"
        >
          {/* Loop progress bar */}
          {loopLength > 0 && (
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--ink-2)] mb-1.5">
                <span data-testid="mock-counter" className="font-semibold text-[var(--ink-1)]">
                  Question {questionNumber} of {loopLength}
                </span>
                <span>{activeRoleLabel}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[var(--surface-soft)] overflow-hidden">
                <div
                  className="h-full bg-[var(--brand-1)] transition-all duration-300"
                  style={{ width: `${Math.min(100, ((questionNumber - 1) / loopLength) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Meta + Stopwatch Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--divider)]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--ink-3)]">
              <span className="font-semibold text-[var(--ink-1)]">
                {topic?.name ?? current.topicSlug}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono tabular-nums ${
                  current.experienceYears === 5
                    ? 'font-semibold text-[var(--accent-magenta)]'
                    : 'text-[var(--ink-2)]'
                }`}
              >
                {current.experienceYears === 5
                  ? '5+ Yrs'
                  : current.experienceYears === 1
                    ? '1 Yr'
                    : `${current.experienceYears} Yrs`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{current.difficulty}</span>
              {current.is2026Trend && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[var(--accent-violet)]">2026 Trend</span>
                </>
              )}
              {loopLength === 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span data-testid="mock-counter" className="font-mono tabular-nums">
                    Question {questionNumber}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-lg font-mono font-bold tabular-nums text-[var(--brand-1)]">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span data-testid="mock-timer">{formatTimer(seconds)}</span>
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--divider)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--surface-soft)] cursor-pointer"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSeconds(0);
                  setTimerRunning(true);
                }}
                aria-label="Reset timer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--divider)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--surface-soft)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Question Prompt */}
          <h2 className="mt-6 font-display text-xl sm:text-2xl font-bold leading-snug text-[var(--ink-1)] text-balance">
            {current.question}
          </h2>

          {/* Primary Controls before reveal */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {!revealed && (
              <>
                <button
                  type="button"
                  onClick={handleReveal}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold hover:bg-[var(--brand-2)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Reveal Answer</span>
                </button>
                {followUps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowFollowUpsPanel((v) => !v)}
                    className="inline-flex items-center gap-1.5 h-11 px-4 rounded-lg bg-[var(--accent-violet-soft)] text-[var(--accent-violet)] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                    <span>{showFollowUpsPanel ? 'Hide Follow-up Hint' : 'Show Follow-up Prompt'}</span>
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => onToggleSaved(current.id)}
              className={`inline-flex items-center gap-1.5 h-11 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ml-auto ${
                isSaved
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-1)] border border-[var(--brand-1)]/40'
                  : 'bg-[var(--surface-soft)] text-[var(--ink-2)] border border-[var(--divider)] hover:text-[var(--ink-1)]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          {/* Optional early follow-up prompt */}
          {!revealed && showFollowUpsPanel && followUps.length > 0 && (
            <div className="mt-4 rounded-xl bg-[var(--accent-violet-soft)] p-4 text-sm text-[var(--ink-1)]">
              <p className="text-xs font-semibold text-[var(--accent-violet)] mb-1">
                Interviewer follow-up to prepare for:
              </p>
              <p className="font-medium">{followUps[0].question}</p>
            </div>
          )}

          {/* Revealed Answer + 3-button Self-Grade */}
          <AnimatePresence>
            {revealed && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="mt-7 pt-6 border-t border-[var(--divider)] space-y-6"
              >
                <div>
                  <p className="text-xs font-semibold text-[var(--ink-3)] mb-3">
                    Model spoken answer
                  </p>
                  <ol className="space-y-2.5 text-[15px] leading-relaxed text-[var(--ink-1)]">
                    {steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span
                          className="mt-1 w-5 h-5 rounded-full shrink-0 inline-flex items-center justify-center text-[11px] font-mono font-semibold tabular-nums bg-[var(--brand-soft)] text-[var(--brand-1)]"
                          aria-hidden="true"
                        >
                          {i + 1}
                        </span>
                        <span className="flex-1 min-w-0">
                          <RichText text={step} onCopyCode={handleCopySnippet} />
                        </span>
                      </li>
                    ))}
                  </ol>
                  {current.visuals && current.visuals.length > 0 && (
                    <QuestionVisuals visuals={current.visuals} onCopyCode={handleCopySnippet} />
                  )}
                </div>

                {followUps.length > 0 && (
                  <div className="pt-4 border-t border-[var(--divider)]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-2)] mb-2.5">
                      <MessageSquareText className="w-3.5 h-3.5 text-[var(--accent-violet)]" aria-hidden="true" />
                      <span>Likely interviewer follow-ups:</span>
                    </div>
                    <div className="space-y-1.5">
                      {followUps.map((fu, idx) => {
                        const open = Boolean(openFollowUps[idx]);
                        return (
                          <div
                            key={idx}
                            className="rounded-lg bg-[var(--surface-soft)] border border-[var(--divider)]/70"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenFollowUps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                              }
                              aria-expanded={open}
                              className="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13.5px] font-medium text-[var(--ink-1)] hover:text-[var(--accent-violet)] cursor-pointer"
                            >
                              <span>{fu.question}</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 shrink-0 text-[var(--ink-3)] transition-transform ${
                                  open ? 'rotate-180 text-[var(--accent-violet)]' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                            {open && (
                              <div className="px-3.5 pb-3 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                                <RichText text={fu.answer} onCopyCode={handleCopySnippet} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tactile 3-Button Self-Grading Bar */}
                <div className="pt-5 border-t border-[var(--divider)] space-y-3">
                  <p className="text-xs font-semibold text-[var(--ink-2)]">
                    Grade your spoken answer to advance
                    {loopLength > 0 && questionNumber === loopLength
                      ? ' & view your Readiness Scorecard'
                      : ''}:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleGrade('nailed')}
                      className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-[var(--accent-emerald)] text-white text-sm font-semibold hover:opacity-92 transition-opacity cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Nailed It</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGrade('polish')}
                      className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-[var(--accent-violet)] text-white text-sm font-semibold hover:opacity-92 transition-opacity cursor-pointer"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Needs Polish</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGrade('missed')}
                      className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-semibold hover:opacity-92 transition-opacity cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Missed</span>
                    </button>
                  </div>
                  <p className="text-[11.5px] text-[var(--ink-3)]">
                    Nailed It marks learned · Needs Polish queues weak spot · Missed saves to both
                    Weak Spots &amp; Saved.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}
    </div>
  );
}
