export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`shimmer rounded-lg bg-slate-200 dark:bg-slate-800 ${className}`} />
  );
}

export function SkeletonRow({ cols = 4 }: { cols?: number }) {
  return (
    <div className="flex items-center gap-4 py-4 px-6 border-b border-slate-100 dark:border-slate-800/40">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-4 ${
            i === 0 ? "w-1/4" : i === 1 ? "w-1/6" : i === 2 ? "w-1/5" : "w-12 ml-auto"
          }`}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/60 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-3/4 mt-2" />
    </div>
  );
}
