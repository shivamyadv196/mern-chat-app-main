
const SidebarSkeleton = () => {
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      {/* Search skeleton */}
      <div className="h-10 animate-pulse rounded-xl bg-white/[0.05]" />

      {/* Filter skeleton */}
      <div className="flex gap-2">
        <div className="h-8 w-16 animate-pulse rounded-full bg-white/[0.05]" />
        <div className="h-8 w-20 animate-pulse rounded-full bg-white/[0.05]" />
      </div>

      {/* User list skeleton */}
      <div className="mt-2 space-y-3">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-3 rounded-xl p-2"
          >
            <div className="size-11 shrink-0 rounded-full bg-white/[0.08]" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-28 rounded bg-white/[0.08]" />
              <div className="h-2.5 w-20 rounded bg-white/[0.05]" />
            </div>

            <div className="size-2 rounded-full bg-white/[0.06]" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SidebarSkeleton;