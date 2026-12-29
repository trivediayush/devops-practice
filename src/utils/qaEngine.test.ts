import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_QUESTIONS, TOPICS, getFollowUpsForQuestion } from '../data/catalog';
import {
  applyMockGradeToProgress,
  computeExperienceCounts,
  computeMockScoreSummary,
  computeProgress,
  filterByRolePreset,
  filterQuestions,
  filterWeakSpotQuestions,
  formatTimer,
  pickMockQuestion,
  pickNextLoopQuestion,
  searchQuestions,
  splitAnswerSteps,
  tokenizeRichText,
} from './qaEngine';

test('catalog contains 2,150+ questions across 16 topics, diagrams, and all 5 experience years (1-5+)', () => {
  assert.equal(TOPICS.length, 16);
  assert.ok(ALL_QUESTIONS.length >= 2150, `Expected >=2150 questions, got ${ALL_QUESTIONS.length}`);

  const topicSlugs = new Set(TOPICS.map((t) => t.slug));
  const ids = new Set<string>();
  let visualCount = 0;

  for (const q of ALL_QUESTIONS) {
    assert.ok(topicSlugs.has(q.topicSlug), `Unknown topicSlug "${q.topicSlug}" on ${q.id}`);
    assert.equal(ids.has(q.id), false, `Duplicate question id "${q.id}"`);
    ids.add(q.id);
    if (q.visuals && q.visuals.length > 0) visualCount++;
  }
  assert.ok(visualCount >= 400, `Expected >=400 questions with diagrams/tables/snippets, got ${visualCount}`);

  const counts = computeExperienceCounts(ALL_QUESTIONS);
  for (const yr of [1, 2, 3, 4, 5] as const) {
    assert.ok(counts[yr] >= 15, `Expected >=15 questions for ${yr} Yr track, got ${counts[yr]}`);
  }
  assert.ok(counts[5] >= 75, `Expected >=75 Senior/Staff 5+ Yr questions, got ${counts[5]}`);

  const aiCount = ALL_QUESTIONS.filter((q) => q.topicSlug === 'ai-infra-finops').length;
  assert.ok(aiCount >= 30, `Expected >=30 AI Infra/FinOps questions, got ${aiCount}`);

  const trendCount = ALL_QUESTIONS.filter((q) => q.is2026Trend).length;
  assert.ok(trendCount >= 150, `Expected >=150 2026-trend questions, got ${trendCount}`);
});

test('catalog strictly excludes career prep, 6LPA, CTC, and salary negotiation content', () => {
  const forbidden = /\b(6\s*lpa|lpa|current\s+ctc|expected\s+ctc|salary\s+negotiation|hr\s+answers|resume\s+tips)\b/i;
  for (const q of ALL_QUESTIONS) {
    assert.equal(
      forbidden.test(`${q.question} ${q.answer}`),
      false,
      `Forbidden career/salary content found in ${q.id}: ${q.question}`
    );
  }
  for (const t of TOPICS) {
    assert.equal(forbidden.test(`${t.name} ${t.blurb}`), false, `Forbidden text in topic ${t.slug}`);
  }
});

test('splitAnswerSteps splits sentences cleanly while keeping e.g. and decimals intact', () => {
  const steps = splitAnswerSteps(
    'Use Gateway API (e.g. HTTPRoute v1.2) instead of Ingress annotations. Run kubectl describe pod to verify events.'
  );
  assert.equal(steps.length, 2);
  assert.ok(steps[0].includes('e.g. HTTPRoute v1.2'));
  assert.ok(steps[1].startsWith('Run kubectl describe pod'));
});

test('tokenizeRichText highlights DevOps CLI commands safely without splitting ssh words', () => {
  const tokens = tokenizeRichText('Run kubectl describe pod and check `ndots:5` config.');
  const codeValues = tokens.filter((t) => t.type === 'code').map((t) => t.value);
  assert.ok(codeValues.some((v) => v.includes('kubectl describe pod')));
  assert.ok(codeValues.includes('ndots:5'));

  const sshTokens = tokenizeRichText('Fix by running ssh-keyscan target-host >> ~/.ssh/known_hosts first.');
  const sshCodes = sshTokens.filter((t) => t.type === 'code').map((t) => t.value);
  assert.equal(sshCodes.includes('ss'), false, 'Must not slice "ss" out of ssh-keyscan or .ssh');
  assert.ok(sshCodes.some((v) => v.startsWith('ssh-keyscan target-host')));
});

test('filterQuestions filters by experience year, difficulty, 2026 trend, unlearned, and search query', () => {
  const learned = new Set<string>([ALL_QUESTIONS[0].id]);
  const res = filterQuestions(
    ALL_QUESTIONS,
    {
      query: 'karpenter',
      topicSlug: 'all',
      experienceYears: 'all',
      difficulty: 'all',
      only2026: true,
      onlyUnlearned: false,
    },
    learned
  );
  assert.ok(res.length >= 2, 'Expected Karpenter 2026 questions to match');
  assert.ok(res.every((q) => q.is2026Trend));

  const exp5 = filterQuestions(
    ALL_QUESTIONS,
    {
      query: '',
      topicSlug: 'kubernetes',
      experienceYears: 5,
      difficulty: 'Advanced',
      only2026: true,
      onlyUnlearned: false,
    },
    learned
  );
  assert.ok(exp5.length >= 4);
  assert.ok(exp5.every((q) => q.experienceYears === 5 && q.topicSlug === 'kubernetes'));
});

test('searchQuestions ranks title and focusArea matches above body-only matches', () => {
  const names = new Map(TOPICS.map((t) => [t.slug, t.name]));
  const hits = searchQuestions(ALL_QUESTIONS, 'Gateway API', names, 10);
  assert.ok(hits.length >= 1);
  assert.ok(
    hits[0].question.toLowerCase().includes('gateway api') ||
      (hits[0].focusArea ?? '').toLowerCase().includes('gateway api')
  );
});

test('computeProgress, pickMockQuestion, follow-ups, and formatTimer behave deterministically', () => {
  const subset = ALL_QUESTIONS.slice(0, 4);
  const prog = computeProgress(subset, new Set([subset[0].id, subset[2].id]));
  assert.deepEqual(prog, { total: 4, learned: 2, percent: 50 });

  const picked = pickMockQuestion(subset, subset[0].id, () => 0);
  assert.equal(picked?.id, subset[1].id);

  const followUps = getFollowUpsForQuestion(subset[0]);
  assert.ok(followUps.length >= 2);

  assert.equal(formatTimer(0), '0:00');
  assert.equal(formatTimer(75), '1:15');
});

test('mock session scoring, topic breakdown, and readiness verdicts calculate accurately', () => {
  const summary = computeMockScoreSummary([
    { questionId: 'a', topicSlug: 'kubernetes', question: 'Q1', grade: 'nailed', seconds: 40 },
    { questionId: 'b', topicSlug: 'kubernetes', question: 'Q2', grade: 'polish', seconds: 60 },
    { questionId: 'c', topicSlug: 'ai-infra-finops', question: 'Q3', grade: 'missed', seconds: 80 },
    { questionId: 'd', topicSlug: 'terraform', question: 'Q4', grade: 'nailed', seconds: 20 },
  ]);

  assert.equal(summary.total, 4);
  assert.equal(summary.nailed, 2);
  assert.equal(summary.polish, 1);
  assert.equal(summary.missed, 1);
  assert.equal(summary.weightedScore, 2.5);
  assert.equal(summary.scorePercent, 63);
  assert.equal(summary.averageSeconds, 50);
  assert.equal(summary.verdict, 'Almost There');
  assert.deepEqual(summary.missedIds, ['b', 'c']);
  // Weakest topic sorted first
  assert.equal(summary.topicBreakdown[0].topicSlug, 'ai-infra-finops');
  assert.equal(summary.topicBreakdown[0].scorePercent, 0);

  const perfect = computeMockScoreSummary([
    { questionId: 'x', topicSlug: 'kubernetes', question: 'QX', grade: 'nailed', seconds: 30 },
  ]);
  assert.equal(perfect.verdict, 'Staff-Bar Ready');
});

test('applyMockGradeToProgress and weak-spot/role-preset filters update state cleanly', () => {
  const base = {
    learnedIds: new Set<string>(['q1']),
    weakSpotIds: new Set<string>(['q2']),
    savedIds: new Set<string>(),
  };

  const afterNailed = applyMockGradeToProgress('nailed', 'q2', base);
  assert.equal(afterNailed.learnedIds.has('q2'), true);
  assert.equal(afterNailed.weakSpotIds.has('q2'), false);

  const afterPolish = applyMockGradeToProgress('polish', 'q3', base);
  assert.equal(afterPolish.weakSpotIds.has('q3'), true);
  assert.equal(afterPolish.savedIds.has('q3'), false);

  const afterMissed = applyMockGradeToProgress('missed', 'q1', base);
  assert.equal(afterMissed.learnedIds.has('q1'), false);
  assert.equal(afterMissed.weakSpotIds.has('q1'), true);
  assert.equal(afterMissed.savedIds.has('q1'), true);

  const seniorPool = filterByRolePreset(ALL_QUESTIONS, 'senior-sre-4-5', new Set());
  assert.ok(seniorPool.length >= 200);
  assert.ok(seniorPool.every((q) => q.experienceYears === 4 || q.experienceYears === 5));

  const weakIds = new Set([ALL_QUESTIONS[0].id, ALL_QUESTIONS[5].id]);
  const weakList = filterWeakSpotQuestions(ALL_QUESTIONS, weakIds);
  assert.equal(weakList.length, 2);

  const weakPreset = filterByRolePreset(ALL_QUESTIONS, 'weak-spots', weakIds);
  assert.equal(weakPreset.length, 2);

  const nextUnseen = pickNextLoopQuestion(ALL_QUESTIONS.slice(0, 3), new Set([ALL_QUESTIONS[0].id]), () => 0);
  assert.equal(nextUnseen?.id, ALL_QUESTIONS[1].id);
});
