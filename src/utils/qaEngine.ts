import type { ExperienceYear, QuestionFilterState, QuestionItem } from '../types/qa';

export interface TextToken {
  type: 'text' | 'code';
  value: string;
}

const CLI_PATTERN =
  /(?<![./\w-])((?:kubectl|docker|terraform|tofu|aws|df|du|lsof|journalctl|systemctl|ss|curl|dig|git|chmod|chown|find|logrotate|usermod|visudo|openssl|tcpdump|helm|ansible|etcdctl|cilium|argocd|cosign|trivy|syft|grype|kyverno|nc|netstat|nstat|runqlat|biolatency|tcpretrans|tcpconnect|ssh-keyscan|ssh|scp|rsync|crictl|podman|flux|vault|kustomize)\b(?:\s+(?:--?[\w-]+|[\w\-<>/.=:*$%|+~]+)){0,4})/g;

/**
 * Splits a spoken interview answer into clean, scannable numbered steps
 * while preserving decimal numbers (e.g. 1.29), flags, and common abbreviations.
 */
export function splitAnswerSteps(answer: string): string[] {
  const trimmed = answer.trim();
  if (!trimmed) return [];

  // Protect common abbreviations and version numbers before splitting on sentence endings
  const placeholder = '\u0000';
  const protectedText = trimmed
    .replace(/\b(e\.g|i\.e|vs|etc)\./gi, `$1${placeholder}`)
    .replace(/(\d)\.(\d)/g, `$1${placeholder}$2`);

  const parts = protectedText
    .split(/(?<=[.!?])\s+(?=[A-Z"'(\d])/)
    .map((segment) => segment.replaceAll(placeholder, '.').trim())
    .filter(Boolean);

  return parts.length > 0 ? parts : [trimmed];
}

/**
 * Safely tokenizes inline CLI commands and backtick expressions into text/code spans
 * without using dangerouslySetInnerHTML.
 */
export function tokenizeRichText(text: string): TextToken[] {
  if (!text) return [];
  const tokens: TextToken[] = [];
  let lastIndex = 0;

  // Match either explicit backtick code or recognized DevOps CLI commands
  const combined = new RegExp(`\`([^\`]+)\`|${CLI_PATTERN.source}`, 'g');
  let match: RegExpExecArray | null;

  while ((match = combined.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const codeText = match[1] ?? match[2] ?? match[0];
    tokens.push({ type: 'code', value: codeText });
    lastIndex = combined.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Multi-facet filter for DevOps Q&As across topic, experience track, difficulty, 2026 trends, and search query.
 */
export function filterQuestions(
  questions: QuestionItem[],
  filters: QuestionFilterState,
  learnedIds: ReadonlySet<string>
): QuestionItem[] {
  const words = filters.query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return questions.filter((item) => {
    if (filters.topicSlug !== 'all' && item.topicSlug !== filters.topicSlug) {
      return false;
    }
    if (filters.experienceYears !== 'all' && item.experienceYears !== filters.experienceYears) {
      return false;
    }
    if (filters.difficulty !== 'all' && item.difficulty !== filters.difficulty) {
      return false;
    }
    if (filters.only2026 && !item.is2026Trend) {
      return false;
    }
    if (filters.onlyUnlearned && learnedIds.has(item.id)) {
      return false;
    }
    if (words.length > 0) {
      const searchable = `${item.question} ${item.answer} ${item.focusArea ?? ''} ${item.topicSlug}`.toLowerCase();
      if (!words.every((word) => searchable.includes(word))) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Ranked global search across questions, answers, focus areas, and topic names.
 */
export function searchQuestions(
  questions: QuestionItem[],
  query: string,
  topicNamesBySlug: ReadonlyMap<string, string>,
  limit = 30
): QuestionItem[] {
  const clean = query.toLowerCase().trim();
  if (!clean) return [];
  const words = clean.split(/\s+/).filter(Boolean);

  const scored: Array<{ item: QuestionItem; score: number }> = [];

  for (const item of questions) {
    const topicName = (topicNamesBySlug.get(item.topicSlug) ?? item.topicSlug).toLowerCase();
    const qLower = item.question.toLowerCase();
    const aLower = item.answer.toLowerCase();
    const fLower = (item.focusArea ?? '').toLowerCase();
    const full = `${qLower} ${aLower} ${fLower} ${topicName}`;

    if (!words.every((w) => full.includes(w))) continue;

    let score = 1;
    if (qLower.includes(clean)) score += 10;
    if (fLower.includes(clean)) score += 8;
    if (topicName.includes(clean)) score += 5;
    for (const w of words) {
      if (qLower.includes(w)) score += 3;
      if (fLower.includes(w)) score += 2;
    }
    if (item.is2026Trend) score += 1.5;

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export interface ProgressStats {
  total: number;
  learned: number;
  percent: number;
}

export function computeProgress(
  questions: QuestionItem[],
  learnedIds: ReadonlySet<string>
): ProgressStats {
  const total = questions.length;
  if (total === 0) return { total: 0, learned: 0, percent: 0 };
  let learned = 0;
  for (const q of questions) {
    if (learnedIds.has(q.id)) learned++;
  }
  return {
    total,
    learned,
    percent: Math.round((learned / total) * 100),
  };
}

export function computeExperienceCounts(
  questions: QuestionItem[]
): Record<ExperienceYear, number> {
  const counts: Record<ExperienceYear, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const q of questions) {
    counts[q.experienceYears] += 1;
  }
  return counts;
}

export function pickMockQuestion(
  pool: QuestionItem[],
  excludeId?: string | null,
  rng: () => number = Math.random
): QuestionItem | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];
  const candidates = excludeId ? pool.filter((q) => q.id !== excludeId) : pool;
  const list = candidates.length > 0 ? candidates : pool;
  const index = Math.floor(rng() * list.length);
  return list[Math.min(index, list.length - 1)];
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

// =========================================================================
// Structured Mock Interview Loop & Weak-Spots Engine (v2.0.0)
// =========================================================================

export type MockGrade = 'nailed' | 'polish' | 'missed';
export type MockLoopLength = 5 | 10 | 0; // 0 = endless
export type MockRolePreset =
  | 'junior-1-2'
  | 'mid-k8s-cloud-3'
  | 'senior-sre-4-5'
  | 'weak-spots'
  | 'custom';

export interface MockAttempt {
  questionId: string;
  topicSlug: string;
  question: string;
  grade: MockGrade;
  seconds: number;
}

export interface TopicBreakdownRow {
  topicSlug: string;
  total: number;
  nailed: number;
  polish: number;
  missed: number;
  scorePercent: number;
}

export interface MockScoreSummary {
  total: number;
  nailed: number;
  polish: number;
  missed: number;
  weightedScore: number; // nailed = 1, polish = 0.5, missed = 0
  scorePercent: number;
  averageSeconds: number;
  verdict: string;
  topicBreakdown: TopicBreakdownRow[];
  missedIds: string[];
}

export function filterByRolePreset(
  questions: QuestionItem[],
  preset: MockRolePreset,
  weakSpotIds: ReadonlySet<string>
): QuestionItem[] {
  switch (preset) {
    case 'junior-1-2':
      return questions.filter((q) => q.experienceYears === 1 || q.experienceYears === 2);
    case 'mid-k8s-cloud-3':
      return questions.filter(
        (q) =>
          q.experienceYears === 3 ||
          (q.experienceYears === 2 &&
            (q.topicSlug === 'kubernetes' || q.topicSlug === 'aws' || q.topicSlug === 'terraform'))
      );
    case 'senior-sre-4-5':
      return questions.filter((q) => q.experienceYears === 4 || q.experienceYears === 5);
    case 'weak-spots':
      return questions.filter((q) => weakSpotIds.has(q.id));
    case 'custom':
    default:
      return questions;
  }
}

export function pickNextLoopQuestion(
  pool: QuestionItem[],
  seenIds: ReadonlySet<string>,
  rng: () => number = Math.random
): QuestionItem | null {
  if (pool.length === 0) return null;
  const unseen = pool.filter((q) => !seenIds.has(q.id));
  const candidates = unseen.length > 0 ? unseen : pool;
  const index = Math.floor(rng() * candidates.length);
  return candidates[Math.min(index, candidates.length - 1)];
}

export function computeMockScoreSummary(attempts: MockAttempt[]): MockScoreSummary {
  const total = attempts.length;
  if (total === 0) {
    return {
      total: 0,
      nailed: 0,
      polish: 0,
      missed: 0,
      weightedScore: 0,
      scorePercent: 0,
      averageSeconds: 0,
      verdict: 'Not started',
      topicBreakdown: [],
      missedIds: [],
    };
  }

  let nailed = 0;
  let polish = 0;
  let missed = 0;
  let totalSeconds = 0;
  const missedIds: string[] = [];
  const byTopic = new Map<string, { total: number; nailed: number; polish: number; missed: number }>();

  for (const a of attempts) {
    totalSeconds += Math.max(0, a.seconds);
    const entry = byTopic.get(a.topicSlug) ?? { total: 0, nailed: 0, polish: 0, missed: 0 };
    entry.total += 1;

    if (a.grade === 'nailed') {
      nailed += 1;
      entry.nailed += 1;
    } else if (a.grade === 'polish') {
      polish += 1;
      entry.polish += 1;
      missedIds.push(a.questionId);
    } else {
      missed += 1;
      entry.missed += 1;
      missedIds.push(a.questionId);
    }
    byTopic.set(a.topicSlug, entry);
  }

  const weightedScore = nailed + polish * 0.5;
  const scorePercent = Math.round((weightedScore / total) * 100);
  const averageSeconds = Math.round(totalSeconds / total);

  let verdict = 'Keep Drilling';
  if (scorePercent >= 85) verdict = 'Staff-Bar Ready';
  else if (scorePercent >= 70) verdict = 'Interview Ready';
  else if (scorePercent >= 50) verdict = 'Almost There';

  const topicBreakdown: TopicBreakdownRow[] = Array.from(byTopic.entries())
    .map(([topicSlug, s]) => ({
      topicSlug,
      ...s,
      scorePercent: Math.round(((s.nailed + s.polish * 0.5) / s.total) * 100),
    }))
    .sort((a, b) => a.scorePercent - b.scorePercent || b.total - a.total);

  return {
    total,
    nailed,
    polish,
    missed,
    weightedScore,
    scorePercent,
    averageSeconds,
    verdict,
    topicBreakdown,
    missedIds,
  };
}

export function applyMockGradeToProgress(
  grade: MockGrade,
  questionId: string,
  state: {
    learnedIds: ReadonlySet<string>;
    weakSpotIds: ReadonlySet<string>;
    savedIds: ReadonlySet<string>;
  }
): {
  learnedIds: Set<string>;
  weakSpotIds: Set<string>;
  savedIds: Set<string>;
} {
  const learnedIds = new Set(state.learnedIds);
  const weakSpotIds = new Set(state.weakSpotIds);
  const savedIds = new Set(state.savedIds);

  if (grade === 'nailed') {
    learnedIds.add(questionId);
    weakSpotIds.delete(questionId);
  } else if (grade === 'polish') {
    weakSpotIds.add(questionId);
  } else {
    learnedIds.delete(questionId);
    weakSpotIds.add(questionId);
    savedIds.add(questionId);
  }

  return { learnedIds, weakSpotIds, savedIds };
}

export function filterWeakSpotQuestions(
  questions: QuestionItem[],
  weakSpotIds: ReadonlySet<string>,
  query = ''
): QuestionItem[] {
  const clean = query.toLowerCase().trim();
  return questions.filter((q) => {
    if (!weakSpotIds.has(q.id)) return false;
    if (!clean) return true;
    return `${q.question} ${q.answer} ${q.topicSlug} ${q.focusArea ?? ''}`
      .toLowerCase()
      .includes(clean);
  });
}

