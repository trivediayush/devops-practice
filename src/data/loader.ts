import { useCallback, useEffect, useState } from 'react';
import type { FollowUpItem, QuestionItem, TopicDefinition } from '../types/qa';

export interface LoadedCatalog {
  ALL_QUESTIONS: QuestionItem[];
  QUESTION_MAP: Map<string, QuestionItem>;
  TOPICS: TopicDefinition[];
  getTopicBySlug: (slug: string) => TopicDefinition | undefined;
  getQuestionsForTopic: (slug: string) => QuestionItem[];
  getFollowUpsForQuestion: (question: QuestionItem) => FollowUpItem[];
}

let cachedCatalog: LoadedCatalog | null = null;
let inflightPromise: Promise<LoadedCatalog> | null = null;

export function getCachedCatalog(): LoadedCatalog | null {
  return cachedCatalog;
}

export function loadCatalog(): Promise<LoadedCatalog> {
  if (cachedCatalog) return Promise.resolve(cachedCatalog);
  if (inflightPromise) return inflightPromise;

  inflightPromise = import('./catalog')
    .then((mod) => {
      const loaded: LoadedCatalog = {
        ALL_QUESTIONS: mod.ALL_QUESTIONS,
        QUESTION_MAP: mod.QUESTION_MAP,
        TOPICS: mod.TOPICS,
        getTopicBySlug: mod.getTopicBySlug,
        getQuestionsForTopic: mod.getQuestionsForTopic,
        getFollowUpsForQuestion: mod.getFollowUpsForQuestion,
      };
      cachedCatalog = loaded;
      return loaded;
    })
    .catch((err) => {
      inflightPromise = null;
      throw err;
    });

  return inflightPromise;
}

/**
 * Prefetches the full Q&A chunk during browser idle time so subsequent
 * navigations feel instantaneous while keeping initial first-load JS tiny.
 */
export function prefetchCatalogOnIdle(): void {
  if (cachedCatalog || inflightPromise) return;
  if (typeof window === 'undefined') return;
  const run = () => {
    void loadCatalog().catch(() => {
      // ignore prefetch errors; active views will show retry UI
    });
  };
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(run, { timeout: 1800 });
  } else {
    window.setTimeout(run, 350);
  }
}

export function useCatalog(active = true) {
  const [catalog, setCatalog] = useState<LoadedCatalog | null>(cachedCatalog);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(active && !cachedCatalog);

  const load = useCallback(() => {
    if (cachedCatalog) {
      setCatalog(cachedCatalog);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    loadCatalog()
      .then((data) => {
        setCatalog(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Unable to load the question bank. Check your connection and try again.');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (active && !catalog) {
      load();
    }
  }, [active, catalog, load]);

  return { catalog, loading, error, retry: load };
}
