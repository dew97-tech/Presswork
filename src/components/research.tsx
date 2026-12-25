import { resumeData } from "@/data/resume";

export function Research() {
  const { education, publications, awards } = resumeData;

  return (
    <div className="wrap grid gap-x-16 gap-y-16 py-16 md:grid-cols-12 md:py-24">
      <section
        id="publications"
        aria-labelledby="publications-heading"
        className="md:col-span-7"
      >
        <h2 id="publications-heading" className="title text-[2.5rem]">
          Published research
        </h2>
        <ul className="mt-8 space-y-9">
          {publications.map((publication) => (
            <li key={publication.title}>
              <a
                href={publication.link}
                target="_blank"
                rel="noreferrer"
                className="link text-2xl font-semibold leading-snug"
              >
                {publication.title}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="meta mt-2">
                {publication.publisher}, {publication.date}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="education"
        aria-labelledby="education-heading"
        className="md:col-span-5"
      >
        <h2 id="education-heading" className="title text-[1.75rem] md:mt-3">
          Education
        </h2>
        <ul className="mt-6 space-y-5">
          {education.map((entry) => (
            <li key={`${entry.degree}-${entry.date}`}>
              <p className="font-semibold leading-snug">{entry.degree}</p>
              <p className="mt-0.5 text-base text-ink-muted">
                {entry.institution}
              </p>
              <p className="meta mt-0.5">
                {entry.date}, GPA {entry.gpa}
              </p>
            </li>
          ))}
        </ul>

        <h2 id="awards" className="title mt-12 text-[1.75rem]">
          Awards
        </h2>
        <ul className="mt-6 space-y-5">
          {awards.map((award) => (
            <li key={award.title}>
              <p className="font-semibold leading-snug">{award.title}</p>
              <p className="mt-0.5 text-base text-ink-muted">
                {award.description}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
