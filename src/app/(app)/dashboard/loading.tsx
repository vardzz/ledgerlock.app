export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-7 w-36 animate-pulse rounded-[6px] bg-raised" />
        <div className="h-4 w-80 animate-pulse rounded-[6px] bg-raised" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-[10px] bg-raised"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-[10px] bg-raised" />
        <div className="h-64 animate-pulse rounded-[10px] bg-raised" />
      </div>
    </div>
  );
}
