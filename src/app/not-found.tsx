import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="wrap flex flex-1 flex-col items-start justify-center py-16"
    >
      <h1 className="display text-[clamp(3rem,9vw,7rem)]">Page not found</h1>
      <p className="mt-6 max-w-[46ch] text-xl leading-snug text-ink-muted">
        Nothing lives at this address. The page may have moved or the link may be
        mistyped.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          Go to the home page
        </Link>
        <Link href="/blog" className="btn">
          Read the blog
        </Link>
      </div>
    </main>
  );
}
