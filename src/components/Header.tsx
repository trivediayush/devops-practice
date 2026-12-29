import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Search, Star, X } from 'lucide-react';
import { BrandEmblem } from './TopicIcon';

export type ActiveSection = 'home' | 'topic' | 'experience' | 'mock' | 'saved';

interface HeaderProps {
  activeSection: ActiveSection;
  savedCount: number;
  weakSpotCount: number;
  mobileNavOpen: boolean;
  onToggleMobileNav: () => void;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

export function Header({
  activeSection,
  savedCount,
  weakSpotCount,
  mobileNavOpen,
  onToggleMobileNav,
  onNavigate,
  onOpenSearch,
}: HeaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max > 40 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
      active
        ? 'text-[var(--brand-1)] font-semibold'
        : 'text-[var(--ink-2)] hover:text-[var(--ink-1)]'
    }`;

  const totalQueue = savedCount + weakSpotCount;

  return (
    <header className="site-header sticky top-0 z-40 h-14 border-b border-[var(--divider)]">
      {/* GPU-composited top coral reading progress rail */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none"
      >
        <div
          className="h-full w-full bg-[var(--brand-1)] origin-left transition-transform duration-100 ease-out"
          style={{
            transform: `scaleX(${scrollProgress})`,
            opacity: scrollProgress > 0.01 ? 1 : 0,
          }}
        />
      </div>

      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileNav}
            aria-label={mobileNavOpen ? 'Close topics menu' : 'Open topics menu'}
            aria-expanded={mobileNavOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 -ml-2 rounded-lg text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--surface-soft)] transition-colors duration-150 shrink-0 cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 text-[var(--ink-1)] font-display font-bold text-[16px] tracking-tight whitespace-nowrap shrink-0"
          >
            <BrandEmblem className="w-7 h-7 shrink-0" />
            <span>DevOps Practice</span>
          </a>
        </div>

        {/* Zone 2: Clean single-line navigation links + ecosystem links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 xl:gap-5 shrink-0"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            aria-current={activeSection === 'home' || activeSection === 'topic' ? 'page' : undefined}
            className={navLinkClass(activeSection === 'home' || activeSection === 'topic')}
          >
            Topics
          </a>
          <a
            href="/experience/3"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/experience/3');
            }}
            aria-current={activeSection === 'experience' ? 'page' : undefined}
            className={navLinkClass(activeSection === 'experience')}
          >
            By Experience
          </a>
          <a
            href="/mock"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/mock');
            }}
            aria-current={activeSection === 'mock' ? 'page' : undefined}
            className={navLinkClass(activeSection === 'mock')}
          >
            Mock Interview
          </a>
          <a
            href="/saved"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/saved');
            }}
            aria-current={activeSection === 'saved' ? 'page' : undefined}
            className={navLinkClass(activeSection === 'saved')}
          >
            Saved
            {totalQueue > 0 && (
              <span className="ml-1 text-xs font-mono tabular-nums text-[var(--ink-3)]">
                ({savedCount})
              </span>
            )}
          </a>
          <span className="hidden xl:inline-block h-4 w-px bg-[var(--divider)]" aria-hidden="true" />
          <a
            href="https://devops.atrivedi.online/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden xl:inline-flex items-center gap-0.5 py-1 text-[13px] font-medium text-[var(--ink-2)] hover:text-[var(--brand-1)] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>Cheatsheets</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
          </a>
          <a
            href="https://built-to-orchestrate.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden xl:inline-flex items-center gap-0.5 py-1 text-[13px] font-medium text-[var(--ink-2)] hover:text-[var(--accent-violet)] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span>Visual Course</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
          </a>
        </nav>

        {/* Zone 3: Search Q&As + Direct Star on GitHub */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search all questions"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[var(--surface-elv)] border border-[var(--divider)] text-[13px] text-[var(--ink-2)] hover:border-[var(--brand-1)] hover:text-[var(--ink-1)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[var(--ink-3)]" aria-hidden="true" />
            <span className="hidden sm:inline">Search Q&amp;As</span>
            <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10.5px] font-mono text-[var(--ink-3)] bg-[var(--surface-soft)] rounded border border-[var(--divider)]">
              /
            </kbd>
          </button>

          <a
            href="https://github.com/trivediayush/devops-practice"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Star on GitHub"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[var(--ink-1)] text-white text-[13px] font-semibold hover:bg-[var(--brand-1)] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Star className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Star on GitHub</span>
          </a>
        </div>
      </div>
    </header>
  );
}
