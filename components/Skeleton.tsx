export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function PageSkeleton() {
  return (
    <div className="app-main">
      <div className="skeleton-stack">
        <SkeletonBlock className="skeleton-title" />
        <div className="grid three">
          <SkeletonBlock className="skeleton-card" />
          <SkeletonBlock className="skeleton-card" />
          <SkeletonBlock className="skeleton-card" />
        </div>
        <SkeletonBlock className="skeleton-table" />
      </div>
    </div>
  );
}
