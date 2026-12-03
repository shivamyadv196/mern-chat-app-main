
const MessageSkeleton = () => {
  return (
    <div className="flex h-full flex-col gap-6 overflow-hidden p-4 sm:p-6">
      {/* Date separator */}
      <div className="flex justify-center">
        <div className="h-6 w-24 animate-pulse rounded-full bg-white/[0.05]" />
      </div>

      {/* Incoming message */}
      <div className="flex items-end gap-2">
        <div className="size-8 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />

        <div className="max-w-[70%] space-y-2">
          <div className="h-16 w-48 animate-pulse rounded-2xl bg-white/[0.06]" />
          <div className="h-3 w-12 animate-pulse rounded bg-white/[0.05]" />
        </div>
      </div>

      {/* Outgoing message */}
      <div className="flex justify-end">
        <div className="max-w-[70%] space-y-2">
          <div className="h-20 w-56 animate-pulse rounded-2xl bg-violet-500/10" />
          <div className="ml-auto h-3 w-12 animate-pulse rounded bg-white/[0.05]" />
        </div>
      </div>

      {/* Incoming message */}
      <div className="flex items-end gap-2">
        <div className="size-8 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />

        <div className="space-y-2">
          <div className="h-12 w-36 animate-pulse rounded-2xl bg-white/[0.06]" />
          <div className="h-3 w-12 animate-pulse rounded bg-white/[0.05]" />
        </div>
      </div>

      {/* Outgoing message */}
      <div className="flex justify-end">
        <div className="space-y-2">
          <div className="h-14 w-44 animate-pulse rounded-2xl bg-violet-500/10" />
          <div className="ml-auto h-3 w-12 animate-pulse rounded bg-white/[0.05]" />
        </div>
      </div>

      {/* Incoming message */}
      <div className="flex items-end gap-2">
        <div className="size-8 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />

        <div className="space-y-2">
          <div className="h-24 w-52 animate-pulse rounded-2xl bg-white/[0.06]" />
          <div className="h-3 w-12 animate-pulse rounded bg-white/[0.05]" />
        </div>
      </div>
    </div>
  );
};

export default MessageSkeleton;
