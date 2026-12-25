export default function Loading() {
  return (
    <div role="status" aria-label="Loading Search Console data" className="space-y-6">
      <div className="space-y-2">
        <div className="h-10 w-72 animate-pulse rounded bg-sunken motion-reduce:animate-none" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-sunken motion-reduce:animate-none" />
      </div>
      <div className="h-24 animate-pulse rounded-lg bg-panel motion-reduce:animate-none" />
      <div className="h-96 animate-pulse rounded-lg bg-panel motion-reduce:animate-none" />
      <div className="h-96 animate-pulse rounded-lg bg-panel motion-reduce:animate-none" />
    </div>
  );
}
