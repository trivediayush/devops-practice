import fs from 'node:fs';
import path from 'node:path';
import { ALL_QUESTIONS, EXPERIENCE_TRACKS, TOPICS } from '../src/data/catalog';
import type { ExperienceYear } from '../src/types/qa';

const SITE_URL = 'https://practice.atrivedi.online';
const rootDir = process.cwd();
const publicDir = path.join(rootDir, 'public');
const metaPath = path.join(rootDir, 'src', 'data', 'catalogMeta.json');

fs.mkdirSync(publicDir, { recursive: true });

// 1. Compute lightweight synchronous catalog metadata (zero Q&A text payload!)
const byYearCounts: Record<ExperienceYear, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
const byYearIds: Record<ExperienceYear, string[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
let totalTrends = 0;

const topicMeta = TOPICS.map((t) => {
  const qs = ALL_QUESTIONS.filter((q) => q.topicSlug === t.slug);
  const trendCount = qs.filter((q) => q.is2026Trend).length;
  return {
    slug: t.slug,
    name: t.name,
    shortName: t.shortName,
    blurb: t.blurb,
    icon: t.icon,
    accent: t.accent,
    isNew2026: Boolean(t.isNew2026),
    count: qs.length,
    trendCount,
    questionIds: qs.map((q) => q.id),
  };
});

for (const q of ALL_QUESTIONS) {
  byYearCounts[q.experienceYears] += 1;
  byYearIds[q.experienceYears].push(q.id);
  if (q.is2026Trend) totalTrends += 1;
}

const catalogMeta = {
  generatedAt: new Date().toISOString().slice(0, 10),
  totalQuestions: ALL_QUESTIONS.length,
  totalTrends,
  experienceCounts: byYearCounts,
  experienceIds: byYearIds,
  topics: topicMeta,
  experienceTracks: EXPERIENCE_TRACKS,
};

fs.writeFileSync(metaPath, JSON.stringify(catalogMeta, null, 2) + '\n', 'utf8');

// 2. Generate public/robots.txt
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

// 3. Generate public/sitemap.xml (/, 16 /topic/:slug, 5 /experience/:year, /mock, /saved)
const today = catalogMeta.generatedAt;
const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
  { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
  { loc: `${SITE_URL}/mock`, priority: '0.9', changefreq: 'weekly' },
  { loc: `${SITE_URL}/saved`, priority: '0.5', changefreq: 'monthly' },
  ...EXPERIENCE_TRACKS.map((t) => ({
    loc: `${SITE_URL}/experience/${t.years}`,
    priority: '0.85',
    changefreq: 'weekly',
  })),
  ...TOPICS.map((t) => ({
    loc: `${SITE_URL}/topic/${t.slug}`,
    priority: '0.9',
    changefreq: 'weekly',
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

// 4. Generate public/llms.txt
const topicLines = topicMeta
  .map((t) => `- [${t.name}](${SITE_URL}/topic/${t.slug}): ${t.count} Q&As (${t.trendCount} 2026 trends) — ${t.blurb}`)
  .join('\n');

const expLines = EXPERIENCE_TRACKS.map(
  (t) => `- [${t.label} (${t.tier})](${SITE_URL}/experience/${t.years}): ${byYearCounts[t.years]} Q&As — ${t.summary}`
).join('\n');

const llmsTxt = `# DevOps Practice v2.0.0

> Fast, structured DevOps, Cloud, SRE & AI-Infra interview practice studio with ${ALL_QUESTIONS.length.toLocaleString()}+ Q&As across ${TOPICS.length} topics, 1–5+ year experience tracks, timed mock interview loops, and readiness scorecards.

- Live App: ${SITE_URL}/
- Companion Cheatsheets: https://devops.atrivedi.online/
- Visual Course: https://built-to-orchestrate.vercel.app/
- Repository: https://github.com/trivediayush/devops-practice

## Core Features
- ${ALL_QUESTIONS.length.toLocaleString()} structured interview Q&As with spoken numbered answers, inline CLI copy, SVG architecture diagrams, and likely interviewer follow-ups.
- ${totalTrends} curated 2026 trend scenarios covering AI Infrastructure (vLLM, SGLang, Kueue, DRA, MCP sandboxing, FOCUS FinOps), Platform Engineering, eBPF, and SLSA Level 3.
- Structured Mock Interview Loops (5 Qs Quick Drill, 10 Qs Full Round, Endless Practice) with role presets, per-question timer, self-grading, and shareable Readiness Scorecards.
- Spaced-repetition Weak Spots Queue persisted locally in browser storage.

## Topics (${TOPICS.length})
${topicLines}

## Experience Tracks (1 to 5+ Years)
${expLines}

## Key Routes
- [Overview Hub](${SITE_URL}/)
- [Mock Interview Simulator](${SITE_URL}/mock)
- [Saved & Weak Spots Queue](${SITE_URL}/saved)
`;
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf8');

console.log(
  `[generate-seo] Generated catalogMeta.json, robots.txt, sitemap.xml (${urls.length} URLs), and llms.txt (${ALL_QUESTIONS.length} Q&As, ${totalTrends} 2026 trends, ${byYearCounts[5]} 5+ Yr Q&As).`
);
