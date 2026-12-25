import type { CaseStudy, CaseStudySection } from "@/data/case-study";
import { resumeData } from "@/data/resume";
import { getSiteUrl } from "@/app/lib/site";
import { ResultBars } from "@/components/result-bars";
import Link from "next/link";

function sectionParagraphs(
  section: CaseStudySection,
  isFirst: boolean,
  lead: string,
): string[] {
  const paragraphs: string[] = [];
  if (isFirst) paragraphs.push(lead);
  if (section.paragraphs) paragraphs.push(...section.paragraphs);
  return paragraphs;
}

export function CaseStudyPage({ data }: { data: CaseStudy }) {
  const { personal } = resumeData;
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${data.href}`;

  const drawable = data.results.filter((result) => result.bar);
  const counted = data.results.filter((result) => !result.bar);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${data.title} case study`,
        description: data.description,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
        author: {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
          name: personal.name,
          url: siteUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: data.title,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className={drawable.length > 0 ? "bg-field text-white" : undefined}>
        <div className="wrap grid gap-x-16 gap-y-12 pb-16 pt-6 md:grid-cols-12 md:pb-20 md:pt-10">
          <header
            className={drawable.length > 0 ? "md:col-span-6" : "md:col-span-9"}
          >
            <Link
              href="/#projects"
              className={
                drawable.length > 0
                  ? "inline-flex min-h-11 items-center text-base underline underline-offset-4 hover:text-field-muted focus-visible:outline-white"
                  : "link inline-flex min-h-11 items-center text-base"
              }
            >
              All work
            </Link>
            <h1 className="display mt-6 text-[clamp(3rem,7vw,5.5rem)]">
              {data.title}
            </h1>
            <p className="mt-6 max-w-[50ch] text-[1.375rem] leading-snug">
              {data.summary}
            </p>
            <p
              className={
                drawable.length > 0
                  ? "mt-5 text-base text-field-muted"
                  : "mt-5 text-base text-ink-muted"
              }
            >
              {data.role} at {data.company}, {data.date}
            </p>
          </header>

          {drawable.length > 0 ? (
            <section
              aria-labelledby="results-heading"
              className="md:col-span-6 md:pt-[4.25rem]"
            >
              <h2 id="results-heading" className="sr-only">
                Results
              </h2>
              <ResultBars results={drawable} showDetail />
            </section>
          ) : null}
        </div>
      </div>

      <div
        className={`wrap space-y-16 pb-20 md:pb-28 ${drawable.length > 0 ? "pt-14 md:pt-20" : "md:pt-4"}`}
      >
        {data.sections.map((section, sectionIndex) => {
          const paragraphs = sectionParagraphs(
            section,
            sectionIndex === 0,
            data.collaboration,
          );
          if (sectionIndex === 0) {
            paragraphs.push(...counted.map((result) => result.detail));
          }

          return (
            <section
              key={section.title}
              className="grid gap-x-10 gap-y-5 md:grid-cols-12"
            >
              <h2 className="title text-[1.875rem] md:col-span-4">
                {section.title}
              </h2>
              <div className="space-y-10 md:col-span-8">
                {paragraphs.length > 0 ? (
                  <div className="max-w-[62ch] space-y-4 text-xl leading-normal">
                    {paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ) : null}

                {section.workstreams?.map((workstream) => (
                  <div key={workstream.title}>
                    <h3 className="text-xl font-semibold">{workstream.title}</h3>
                    <ul className="mt-3 max-w-[66ch] list-disc space-y-3 pl-5 text-ink-muted marker:text-ink-faint">
                      {workstream.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        <nav aria-label="Case study actions" className="flex flex-wrap gap-3">
          <a href={`mailto:${personal.email}`} className="btn btn-primary">
            Email me
          </a>
          <a
            href="/David_Mallick_CV.pdf"
            download="David_Mallick_CV.pdf"
            className="btn"
          >
            Download CV
          </a>
          <Link href="/#projects" className="btn">
            All work
          </Link>
        </nav>
      </div>
    </article>
  );
}
