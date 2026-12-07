export default function TransactionsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-4 w-72 animate-pulse rounded-[6px] bg-raised" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <div className="h-9 w-60 animate-pulse rounded-[6px] bg-raised" />
          <div className="h-9 w-28 animate-pulse rounded-[6px] bg-raised" />
          <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        </div>
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
      </div>

      <div className="space-y-2 rounded-[10px] border border-border bg-surface p-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-10 w-full animate-pulse rounded-[6px] bg-raised" />
        ))}
      </div>
    </div>
  );
}
