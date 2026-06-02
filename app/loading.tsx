import { SkeletonBlock } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main className="section">
      <div className="container skeleton-stack">
        <SkeletonBlock className="skeleton-title" />
        <SkeletonBlock className="skeleton-card" />
        <SkeletonBlock className="skeleton-table" />
      </div>
    </main>
  );
}
