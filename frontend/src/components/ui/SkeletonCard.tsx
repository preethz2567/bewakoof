export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={[
        "flex animate-pulse flex-col overflow-hidden rounded-[0.75rem] border border-[#eeeeee] bg-white",
        className,
      ].join(" ")}
    >
      <div className="aspect-[4/5] w-full bg-[#eeeeee]" />
      <div className="space-y-2 p-3">
        <div className="flex items-center justify-between">
          <div className="h-3 w-24 rounded bg-[#eeeeee]" />
          <div className="h-4 w-4 rounded-full bg-[#eeeeee]" />
        </div>
        <div className="h-3 w-full rounded bg-[#f5f5f5]" />
        <div className="flex items-center gap-2 pt-1">
          <div className="h-4 w-14 rounded bg-[#eeeeee]" />
          <div className="h-3 w-12 rounded bg-[#f5f5f5]" />
          <div className="h-3 w-14 rounded bg-[#f5f5f5]" />
        </div>
      </div>
    </div>
  );
}
