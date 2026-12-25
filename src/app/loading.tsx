export default function Loading() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center">
      <div
        role="status"
        aria-label="Loading"
        className="size-6 animate-spin rounded-full border-2 border-rule border-t-brand"
      />
    </div>
  );
}
