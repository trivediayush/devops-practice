import rawMeta from './catalogMeta.json';
import type { ExperienceTrackMeta, ExperienceYear, TopicIconName } from '../types/qa';

export interface TopicSummary {
  slug: string;
  name: string;
  shortName: string;
  blurb: string;
  icon: TopicIconName;
  accent: string;
  isNew2026: boolean;
  count: number;
  trendCount: number;
  questionIds: string[];
}

interface CatalogMetaPayload {
  generatedAt: string;
  totalQuestions: number;
  totalTrends: number;
  experienceCounts: Record<string, number>;
  experienceIds: Record<string, string[]>;
  topics: TopicSummary[];
  experienceTracks: ExperienceTrackMeta[];
}

const META = rawMeta as unknown as CatalogMetaPayload;

export const TOTAL_QUESTIONS = META.totalQuestions;
export const TOTAL_2026_TRENDS = META.totalTrends;
export const TOPIC_SUMMARIES: TopicSummary[] = META.topics;
export const EXPERIENCE_TRACKS: ExperienceTrackMeta[] = META.experienceTracks;

export const EXPERIENCE_COUNTS: Record<ExperienceYear, number> = {
  1: META.experienceCounts['1'] ?? 0,
  2: META.experienceCounts['2'] ?? 0,
  3: META.experienceCounts['3'] ?? 0,
  4: META.experienceCounts['4'] ?? 0,
  5: META.experienceCounts['5'] ?? 0,
};

export const EXPERIENCE_IDS: Record<ExperienceYear, string[]> = {
  1: META.experienceIds['1'] ?? [],
  2: META.experienceIds['2'] ?? [],
  3: META.experienceIds['3'] ?? [],
  4: META.experienceIds['4'] ?? [],
  5: META.experienceIds['5'] ?? [],
};

const TOPIC_SUMMARY_MAP = new Map<string, TopicSummary>(
  TOPIC_SUMMARIES.map((t) => [t.slug, t])
);

export const TOPIC_NAME_MAP = new Map<string, string>(
  TOPIC_SUMMARIES.map((t) => [t.slug, t.shortName])
);

export function getTopicSummary(slug: string): TopicSummary | undefined {
  return TOPIC_SUMMARY_MAP.get(slug);
}

export function countLearnedInIds(
  ids: readonly string[],
  learnedIds: ReadonlySet<string>
): { total: number; learned: number; percent: number } {
  const total = ids.length;
  if (total === 0) return { total: 0, learned: 0, percent: 0 };
  let learned = 0;
  for (const id of ids) {
    if (learnedIds.has(id)) learned += 1;
  }
  return { total, learned, percent: Math.round((learned / total) * 100) };
}

export function countTotalLearned(
  learnedIds: ReadonlySet<string>
): { total: number; learned: number; percent: number } {
  let learned = 0;
  for (const t of TOPIC_SUMMARIES) {
    for (const id of t.questionIds) {
      if (learnedIds.has(id)) learned += 1;
    }
  }
  const total = TOTAL_QUESTIONS;
  return { total, learned, percent: total === 0 ? 0 : Math.round((learned / total) * 100) };
}
