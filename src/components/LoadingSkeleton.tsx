interface LoadingSkeletonProps {
  rows?: number;
  label?: string;
}

export function QuestionListSkeleton({
  rows = 5,
  label = 'Loading interview questions…',
}: LoadingSkeletonProps) {
  return (
    <div className="space-y-3" role="status" aria-live="polite" aria-label={label}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl bg-[var(--surface-elv)] border border-[var(--divider)] p-4 sm:p-5 flex items-start gap-3.5"
        >
          <div className="w-7 h-7 rounded-md bg-[var(--surface-soft)] animate-pulse shrink-0" />
          <div className="flex-1 space-y-2.5 min-w-0">
            <div className="h-4 bg-[var(--surface-soft)] rounded w-5/6 animate-pulse" />
            <div className="h-3 bg-[var(--surface-soft)] rounded w-2/5 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LoadErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl bg-[var(--surface-elv)] border border-[var(--divider)] p-10 text-center">
      <p className="text-base font-bold text-[var(--ink-1)]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 h-10 px-5 rounded-lg bg-[var(--brand-1)] text-white text-sm font-semibold hover:bg-[var(--brand-2)] transition-colors cursor-pointer"
      >
        Retry Loading
      </button>
    </div>
  );
}
