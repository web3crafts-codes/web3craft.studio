export default function AdminLoading() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="h-7 w-44 animate-pulse rounded-lg bg-border-subtle/80" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-border-subtle/60" />
      </div>
      <div className="h-14 animate-pulse rounded-[12px] border border-border-subtle bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-[12px] border border-border-subtle bg-white"
          />
        ))}
      </div>
    </div>
  );
}
