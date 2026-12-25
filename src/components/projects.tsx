import { ResultBars } from "@/components/result-bars";
import { slugify } from "@/app/lib/slug";
import { bridgeBooksCaseStudy } from "@/data/bridgebooks-case-study";
import { jobs } from "@/data/resume";
import Image from "next/image";
import Link from "next/link";

const projects = jobs.flatMap((job) =>
  job.projects.map((project) => ({
    ...project,
    company: job.company,
    date: job.date,
  })),
);

const featured = projects.find(
  (project) => project.name === bridgeBooksCaseStudy.title,
);

// Projects with a screenshot come first, so each row of the grid matches.
const otherProjects = projects
  .filter((project) => project.name !== bridgeBooksCaseStudy.title)
  .sort((a, b) => Number(!!b.screenshot) - Number(!!a.screenshot));

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading" className="sr-only">
        Selected work
      </h2>

      <article
        id={slugify(bridgeBooksCaseStudy.title)}
        className="bg-field text-white"
      >
        <div className="wrap grid gap-x-16 gap-y-12 py-16 md:grid-cols-2 md:py-24">
          <div className="flex flex-col items-start">
            <h3 className="display text-[clamp(2.75rem,6vw,4.75rem)]">
              {bridgeBooksCaseStudy.title}
            </h3>
            <p className="mt-6 max-w-[46ch] text-xl leading-snug">
              {bridgeBooksCaseStudy.summary}{" "}
              {bridgeBooksCaseStudy.collaboration}
            </p>
            <p className="mt-4 text-base text-field-muted">
              {bridgeBooksCaseStudy.company}, {bridgeBooksCaseStudy.date}
              {featured ? `. ${featured.stack.join(", ")}.` : null}
            </p>
            <Link
              href={bridgeBooksCaseStudy.href}
              className="btn mt-8 border-transparent bg-white font-semibold text-field hover:bg-field-muted focus-visible:outline-white"
            >
              Read the case study
            </Link>
          </div>
          <ResultBars results={bridgeBooksCaseStudy.results} />
        </div>
      </article>

      <div className="wrap grid gap-x-16 gap-y-14 py-16 md:grid-cols-2 md:py-24">
        {otherProjects.map((project) => (
          <article key={project.name} id={slugify(project.name)}>
            {project.screenshot ? (
              <figure className="mb-6">
                <Image
                  src={project.screenshot.src}
                  alt={project.screenshot.alt}
                  width={1600}
                  height={1000}
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="image-edge w-full rounded-lg"
                />
                <figcaption className="meta mt-2">
                  {project.screenshot.caption}
                </figcaption>
              </figure>
            ) : null}
            <h3 className="title text-[2rem]">{project.name}</h3>
            <p className="mt-3 max-w-[52ch] text-xl leading-snug">
              {project.description}
            </p>
            {project.outcomes?.map((outcome) => (
              <p
                key={outcome.label}
                className="mt-3 max-w-[50ch] text-ink-muted"
              >
                {outcome.detail}
              </p>
            ))}
            <p className="meta mt-4">
              {project.company}, {project.date}. {project.stack.join(", ")}.
            </p>
            {project.href ? (
              <Link
                href={project.href}
                className="link mt-2 inline-flex min-h-11 items-center"
              >
                Read the {project.name} case study
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
