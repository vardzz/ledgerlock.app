export default function FlagsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-28 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-4 w-72 animate-pulse rounded-[6px] bg-raised" />
      </div>

      <div className="flex items-center justify-between">
        <div className="h-10 w-64 animate-pulse rounded-[8px] bg-raised" />
        <div className="h-9 w-24 animate-pulse rounded-[6px] bg-raised" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 w-full animate-pulse rounded-[10px] bg-raised"
          />
        ))}
      </div>
    </div>
  );
}
