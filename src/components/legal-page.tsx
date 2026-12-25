export type LegalSection = {
  heading: string;
  paragraphs: string[];
  items?: string[];
};

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <article className="wrap pb-24 pt-10 md:pt-16">
      <header>
        <h1 className="display text-[clamp(2.75rem,6vw,4.5rem)]">{title}</h1>
        <p className="mt-6 max-w-[56ch] text-[1.375rem] leading-snug text-ink-muted">
          {intro}
        </p>
        <p className="meta mt-4">Last updated {updated}</p>
      </header>

      <div className="mt-14 space-y-12">
        {sections.map((section) => (
          <section
            key={section.heading}
            className="grid gap-x-10 gap-y-3 md:grid-cols-12"
          >
            <h2 className="title text-2xl md:col-span-4">{section.heading}</h2>
            <div className="max-w-[54ch] space-y-4 md:col-span-8">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.items && (
                <ul className="list-disc space-y-2 pl-5 marker:text-ink-faint">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
