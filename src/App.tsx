import { useCallback, useEffect, useMemo, useState } from 'react';
import { Route, Switch, useLocation } from 'wouter';
import { MotionConfig } from 'motion/react';
import { Analytics } from '@vercel/analytics/react';
import { ArrowUpRight } from 'lucide-react';
import { Header, type ActiveSection } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SearchModal } from './components/SearchModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomeView } from './views/HomeView';
import { TopicView } from './views/TopicView';
import { ExperienceView } from './views/ExperienceView';
import { MockInterviewView } from './views/MockInterviewView';
import { SavedView } from './views/SavedView';
import { EXPERIENCE_TRACKS, TOTAL_QUESTIONS, getTopicSummary } from './data/metadata';
import { prefetchCatalogOnIdle } from './data/loader';
import {
  applyMockGradeToProgress,
  type MockGrade,
  type MockRolePreset,
} from './utils/qaEngine';
import type { ExperienceYear, QuestionItem } from './types/qa';

const SITE_ORIGIN = 'https://practice.atrivedi.online';

function parseLegacyHash(rawHash: string): string | null {
  if (!rawHash || !rawHash.startsWith('#/')) return null;
  const parts = rawHash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 't' && parts[1]) return `/topic/${parts[1]}`;
  if (parts[0] === 'topic' && parts[1]) return `/topic/${parts[1]}`;
  if (parts[0] === 'experience') {
    const parsed = Number(parts[1]);
    const yr = parsed >= 1 && parsed <= 5 ? parsed : 3;
    return `/experience/${yr}`;
  }
  if (parts[0] === 'mock') return '/mock';
  if (parts[0] === 'saved') return '/saved';
  return '/';
}

function loadIdSet(key: string, legacyKey?: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.map(String));
    }
    if (legacyKey) {
      const oldRaw = localStorage.getItem(legacyKey);
      if (oldRaw) {
        const oldParsed = JSON.parse(oldRaw);
        if (Array.isArray(oldParsed)) {
          return new Set(oldParsed.map((x) => (typeof x === 'number' ? `leg-${x}` : String(x))));
        }
      }
    }
  } catch {
    // ignore storage quota / privacy mode errors
  }
  return new Set();
}

function updateSeoHead(pathname: string): void {
  let title = 'DevOps Practice — 2026 Interview Studio & Mock Simulator';
  let description = `Fast, structured DevOps, Cloud, SRE & AI-Infra interview practice studio with ${TOTAL_QUESTIONS.toLocaleString()}+ Q&As across 16 topics, 1–5+ year tracks, timed mock loops, and readiness scorecards.`;
  let canonicalPath = '/';

  if (pathname.startsWith('/topic/')) {
    const slug = pathname.replace('/topic/', '').split('/')[0];
    const topic = getTopicSummary(slug);
    canonicalPath = `/topic/${slug}`;
    if (topic) {
      title = `${topic.name} Interview Questions (${topic.count} Q&As) — DevOps Practice`;
      description = `${topic.count} ${topic.name} interview Q&As including ${topic.trendCount} 2026 scenarios. ${topic.blurb}`;
    }
  } else if (pathname.startsWith('/experience/')) {
    const rawYr = Number(pathname.replace('/experience/', '').split('/')[0]);
    const yr = (rawYr >= 1 && rawYr <= 5 ? rawYr : 3) as ExperienceYear;
    const track = EXPERIENCE_TRACKS.find((t) => t.years === yr);
    canonicalPath = `/experience/${yr}`;
    if (track) {
      title = `${track.label} (${track.tier}) DevOps Interviews — DevOps Practice`;
      description = track.summary;
    }
  } else if (pathname === '/mock') {
    canonicalPath = '/mock';
    title = 'Mock Interview Simulator & Readiness Scorecard — DevOps Practice';
    description =
      'Practice timed 5- or 10-question DevOps, Cloud, SRE & AI-Infra mock interview loops with self-grading and shareable readiness scorecards.';
  } else if (pathname === '/saved') {
    canonicalPath = '/saved';
    title = 'Saved & Weak Spots Queue — DevOps Practice';
    description =
      'Review bookmarked DevOps interview questions and spaced-repetition weak spots saved from mock interview loops.';
  }

  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);

  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${SITE_ORIGIN}${canonicalPath}`;
}

export default function App() {
  const [location, setLocation] = useLocation();
  const [learnedIds, setLearnedIds] = useState<Set<string>>(() => loadIdSet('dp_learned', 'done'));
  const [savedIds, setSavedIds] = useState<Set<string>>(() => loadIdSet('dp_saved', 'saved'));
  const [weakSpotIds, setWeakSpotIds] = useState<Set<string>>(() => loadIdSet('dp_weak_spots'));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [focusQuestionId, setFocusQuestionId] = useState<string | null>(null);
  const [mockPreset, setMockPreset] = useState<MockRolePreset>('mid-k8s-cloud-3');
  const [toast, setToast] = useState<string | null>(null);

  // Redirect legacy hash URLs (#/t/kubernetes, #/experience/2, #/mock, #/saved)
  useEffect(() => {
    const legacyTarget = parseLegacyHash(window.location.hash);
    if (legacyTarget) {
      window.history.replaceState(null, '', legacyTarget);
      setLocation(legacyTarget, { replace: true });
    }
  }, [setLocation]);

  // Idle-prefetch full Q&A chunk so interactions stay instant after fast first paint
  useEffect(() => {
    prefetchCatalogOnIdle();
  }, []);

  // Sync per-route SEO meta tags & scroll to top
  useEffect(() => {
    updateSeoHead(location);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location]);

  // Persist learned, saved, and weak-spots progress
  useEffect(() => {
    try {
      localStorage.setItem('dp_learned', JSON.stringify([...learnedIds]));
    } catch {
      // ignore
    }
  }, [learnedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('dp_saved', JSON.stringify([...savedIds]));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('dp_weak_spots', JSON.stringify([...weakSpotIds]));
    } catch {
      // ignore
    }
  }, [weakSpotIds]);

  // Global keyboard shortcuts: / or Cmd/Ctrl+K opens search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  const navigate = useCallback(
    (path: string) => {
      if (path !== '/mock') setMockPreset('mid-k8s-cloud-3');
      if (location === path) {
        setMobileNavOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setLocation(path);
      }
    },
    [location, setLocation]
  );

  const toggleLearned = useCallback((id: string) => {
    setLearnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setToast('Removed from saved');
      } else {
        next.add(id);
        setToast('Saved for revision');
      }
      return next;
    });
  }, []);

  const removeWeakSpot = useCallback((id: string) => {
    setWeakSpotIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setToast('Cleared from weak spots');
  }, []);

  const handleGradeQuestion = useCallback(
    (id: string, grade: MockGrade) => {
      const updated = applyMockGradeToProgress(grade, id, {
        learnedIds,
        weakSpotIds,
        savedIds,
      });
      setLearnedIds(updated.learnedIds);
      setWeakSpotIds(updated.weakSpotIds);
      setSavedIds(updated.savedIds);
      if (grade === 'nailed') setToast('Nailed it — marked learned');
      else if (grade === 'polish') setToast('Added to Weak Spots queue');
      else setToast('Saved to Weak Spots & Revision');
    },
    [learnedIds, weakSpotIds, savedIds]
  );

  const handleDrillWeakSpots = useCallback(() => {
    setMockPreset('weak-spots');
    setLocation('/mock');
  }, [setLocation]);

  const handleSelectSearchQuestion = useCallback(
    (item: QuestionItem) => {
      setFocusQuestionId(item.id);
      navigate(`/topic/${item.topicSlug}`);
    },
    [navigate]
  );

  const handleConsumedFocus = useCallback(() => {
    setFocusQuestionId(null);
  }, []);

  // Derive active nav state from History-API location
  const activeSection: ActiveSection = useMemo(() => {
    if (location.startsWith('/topic/')) return 'topic';
    if (location.startsWith('/experience/')) return 'experience';
    if (location === '/mock') return 'mock';
    if (location === '/saved') return 'saved';
    return 'home';
  }, [location]);

  const activeTopicSlug = useMemo(() => {
    if (!location.startsWith('/topic/')) return null;
    return location.replace('/topic/', '').split('/')[0] || null;
  }, [location]);

  const savedCount = savedIds.size;
  const weakSpotCount = weakSpotIds.size;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[var(--surface-bg)] text-[var(--ink-1)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--brand-1)] focus:text-white focus:text-sm focus:font-semibold"
        >
          Skip to main content
        </a>

        <Header
          activeSection={activeSection}
          savedCount={savedCount}
          weakSpotCount={weakSpotCount}
          mobileNavOpen={mobileNavOpen}
          onToggleMobileNav={() => setMobileNavOpen((o) => !o)}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <div className="flex-1 w-full max-w-[1440px] mx-auto flex min-w-0">
          <Sidebar
            activeSection={activeSection}
            activeTopicSlug={activeTopicSlug}
            learnedIds={learnedIds}
            savedCount={savedCount}
            weakSpotCount={weakSpotCount}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
            onNavigate={navigate}
          />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-24 md:pb-14 focus:outline-none"
          >
            <div className="max-w-[980px] mx-auto">
              <Switch>
                <Route path="/">
                  {() => (
                    <HomeView
                      learnedIds={learnedIds}
                      savedCount={savedCount}
                      weakSpotCount={weakSpotCount}
                      onNavigate={navigate}
                      onOpenSearch={() => setSearchOpen(true)}
                    />
                  )}
                </Route>

                <Route path="/topic/:slug">
                  {(params) => (
                    <TopicView
                      slug={params.slug}
                      focusQuestionId={focusQuestionId}
                      learnedIds={learnedIds}
                      savedIds={savedIds}
                      weakSpotIds={weakSpotIds}
                      onToggleLearned={toggleLearned}
                      onToggleSaved={toggleSaved}
                      onRemoveWeakSpot={removeWeakSpot}
                      onNavigate={navigate}
                      onNotify={notify}
                      onConsumedFocus={handleConsumedFocus}
                    />
                  )}
                </Route>

                <Route path="/experience/:year">
                  {(params) => {
                    const parsed = Number(params.year);
                    const yr: ExperienceYear =
                      parsed === 1 || parsed === 2 || parsed === 3 || parsed === 4 || parsed === 5
                        ? parsed
                        : 3;
                    return (
                      <ExperienceView
                        selectedYear={yr}
                        learnedIds={learnedIds}
                        savedIds={savedIds}
                        weakSpotIds={weakSpotIds}
                        onSelectYear={(nextYr) => navigate(`/experience/${nextYr}`)}
                        onToggleLearned={toggleLearned}
                        onToggleSaved={toggleSaved}
                        onRemoveWeakSpot={removeWeakSpot}
                        onNotify={notify}
                      />
                    );
                  }}
                </Route>

                <Route path="/mock">
                  {() => (
                    <MockInterviewView
                      learnedIds={learnedIds}
                      savedIds={savedIds}
                      weakSpotIds={weakSpotIds}
                      initialPreset={mockPreset}
                      onGradeQuestion={handleGradeQuestion}
                      onToggleSaved={toggleSaved}
                      onReviewMissed={() => navigate('/saved')}
                      onNotify={notify}
                    />
                  )}
                </Route>

                <Route path="/saved">
                  {() => (
                    <SavedView
                      savedIds={savedIds}
                      weakSpotIds={weakSpotIds}
                      learnedIds={learnedIds}
                      onToggleLearned={toggleLearned}
                      onToggleSaved={toggleSaved}
                      onRemoveWeakSpot={removeWeakSpot}
                      onDrillWeakSpots={handleDrillWeakSpots}
                      onNavigate={navigate}
                      onNotify={notify}
                    />
                  )}
                </Route>

                <Route>
                  {() => (
                    <HomeView
                      learnedIds={learnedIds}
                      savedCount={savedCount}
                      weakSpotCount={weakSpotCount}
                      onNavigate={navigate}
                      onOpenSearch={() => setSearchOpen(true)}
                    />
                  )}
                </Route>
              </Switch>

              <footer className="mt-14 pt-6 border-t border-[var(--divider)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-3)]">
                <span>DevOps Practice v2.0.0 · {TOTAL_QUESTIONS.toLocaleString()}+ Q&amp;As</span>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="https://devops.atrivedi.online/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--ink-2)] hover:text-[var(--brand-1)] transition-colors"
                  >
                    <span>Cheatsheets</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://built-to-orchestrate.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--ink-2)] hover:text-[var(--accent-violet)] transition-colors"
                  >
                    <span>Visual Course</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="https://github.com/trivediayush/devops-practice"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--ink-2)] hover:text-[var(--ink-1)] transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </footer>
            </div>
          </main>
        </div>

        <MobileBottomNav
          activeSection={activeSection}
          savedCount={savedCount}
          weakSpotCount={weakSpotCount}
          onNavigate={navigate}
        />

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectQuestion={handleSelectSearchQuestion}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed left-1/2 -translate-x-1/2 bottom-20 md:bottom-6 z-50 px-4 py-2 rounded-lg bg-[var(--ink-1)] text-white text-xs font-semibold shadow-lg pointer-events-none"
          >
            {toast}
          </div>
        )}

        <Analytics />
      </div>
    </MotionConfig>
  );
}
