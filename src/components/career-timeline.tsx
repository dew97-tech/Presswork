import { jobs } from "@/data/resume";
import { careerTimeline, totalExperience } from "@/lib/experience";
import { slugify } from "@/app/lib/slug";
import { cn } from "@/lib/utils";

/** Every role on one month scale, so length and overlap are read, not described. */
export function CareerTimeline() {
  const { rows, years, startLabel } = careerTimeline();
  const total = totalExperience();

  return (
    <section id="experience" aria-labelledby="experience-heading">
      <div className="grid gap-x-10 md:grid-cols-12">
        <h2
          id="experience-heading"
          className="title text-[1.375rem] md:col-span-4"
        >
          {total.label} of experience
        </h2>
        <div
          aria-hidden="true"
          className="meta relative mt-5 h-5 md:col-span-8 md:mt-1"
        >
          <span className="absolute left-0 hidden sm:inline">{startLabel}</span>
          {years.map((entry) => (
            <span
              key={entry.year}
              className="absolute border-l border-control pl-1.5"
              style={{ left: `${entry.left}%` }}
            >
              {entry.year}
            </span>
          ))}
        </div>
      </div>

      <ol className="mt-3">
        {rows.map((row, rowIndex) => {
          const job = jobs[rowIndex];

          return (
            <li
              key={row.company}
              className="grid gap-x-10 gap-y-3 py-4 md:grid-cols-12"
            >
              <div className="md:col-span-4">
                <h3 className="text-xl font-semibold leading-tight">
                  {row.company}
                </h3>
                <p className="mt-1 text-base leading-snug text-ink-muted">
                  {job.role}
                </p>
                <p className="meta mt-1">
                  {job.date}
                  {row.duration ? `, ${row.duration}` : ""}
                </p>
                {job.promotions.map((promotion) => (
                  <p key={promotion.role} className="meta mt-0.5">
                    Joined as {promotion.role}, {promotion.date}
                  </p>
                ))}
              </div>

              <div className="md:col-span-8">
                <div className="data-track relative h-9 bg-soft" aria-hidden="true">
                  {years.map((entry) => (
                    <span
                      key={entry.year}
                      className="absolute inset-y-0 border-l border-rule"
                      style={{ left: `${entry.left}%` }}
                    />
                  ))}
                  {row.segments.map((segment, segmentIndex) => {
                    const isEarlierRole =
                      segmentIndex < row.segments.length - 1;
                    return (
                      <span
                        key={segment.role}
                        className={cn(
                          "timeline-bar data-bar absolute inset-y-0",
                          segment.current
                            ? "data-bar-current bg-brand"
                            : isEarlierRole
                              ? "bg-ink-faint"
                              : "bg-ink",
                        )}
                        style={
                          {
                            left: `${segment.left}%`,
                            width: `${segment.width}%`,
                            "--delay": `${(rows.length - 1 - rowIndex) * 110}ms`,
                          } as React.CSSProperties
                        }
                      />
                    );
                  })}
                </div>
                <p className="mt-2 flex flex-wrap gap-x-5 text-base">
                  {job.projects.map((project) => (
                    <a
                      key={project.name}
                      href={`#${slugify(project.name)}`}
                      className="link inline-flex min-h-8 items-center"
                    >
                      {project.name}
                    </a>
                  ))}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
