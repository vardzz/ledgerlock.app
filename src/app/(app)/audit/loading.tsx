export default function AuditLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-36 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-4 w-80 animate-pulse rounded-[6px] bg-raised" />
      </div>

      <div className="h-12 w-full animate-pulse rounded-[10px] bg-raised" />

      <div className="flex flex-wrap gap-2">
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-9 w-32 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-9 w-36 animate-pulse rounded-[6px] bg-raised" />
      </div>

      <div className="space-y-2 rounded-[10px] border border-border bg-surface p-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-12 w-full animate-pulse rounded-[6px] bg-raised" />
        ))}
      </div>
    </div>
  );
}
