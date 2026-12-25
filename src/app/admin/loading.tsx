export default function AdminLoading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <div className="h-10 w-56 animate-pulse rounded bg-sunken motion-reduce:animate-none" />
      <div className="h-24 animate-pulse rounded-lg bg-panel motion-reduce:animate-none" />
      <div className="h-96 animate-pulse rounded-lg bg-panel motion-reduce:animate-none" />
    </div>
  );
}
