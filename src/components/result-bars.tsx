import type { CaseStudyResult } from "@/data/case-study";
import { cn } from "@/lib/utils";

/** Results drawn as the share they describe, on the magenta field. */
export function ResultBars({
  results,
  showDetail = false,
  className,
}: {
  results: readonly CaseStudyResult[];
  showDetail?: boolean;
  className?: string;
}) {
  return (
    <dl className={cn("space-y-8", className)}>
      {results.map((result) => (
        <div key={result.label}>
          <dt className="sr-only">{result.label}</dt>
          <dd>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="title text-[2.5rem] leading-none tabular-nums">
                {result.value}
              </span>
              <span aria-hidden="true" className="text-xl">
                {result.label}
              </span>
            </p>
            {result.bar ? (
              <>
                <div aria-hidden="true" className="data-track mt-3 h-4 bg-field-track">
                  <div
                    className="data-bar h-full bg-white"
                    style={{ width: `${result.bar.percent}%` }}
                  />
                </div>
                <p className="mt-2 text-base text-field-muted">
                  {result.bar.caption}
                  {showDetail ? `. ${result.detail}` : ""}
                </p>
              </>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
