export function SkeletonCard() {
  return <div className="h-[130px] animate-pulse rounded-xl bg-muted" />;
}

export function SkeletonChart({ height = 260 }: { height?: number }) {
  return <div className="animate-pulse rounded-xl bg-muted" style={{ height }} />;
}

export function SkeletonTable({ rows = 5, height = 40 }: { rows?: number; height?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-lg bg-muted" style={{ height }} />
      ))}
    </div>
  );
}
