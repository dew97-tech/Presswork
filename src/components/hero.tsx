import { CareerTimeline } from "@/components/career-timeline";
import { resumeData } from "@/data/resume";

export function Hero() {
  const { personal } = resumeData;

  return (
    <div className="wrap pb-16 pt-10 md:pb-24 md:pt-14">
      <h1 className="display text-[clamp(3.75rem,12vw,10.75rem)] md:-ml-1">
        {personal.name}
      </h1>

      <div className="mt-7 grid items-end gap-x-10 gap-y-6 md:mt-8 md:grid-cols-12">
        <p className="text-[1.375rem] leading-snug text-ink-muted md:col-span-7 md:text-2xl md:leading-snug">
          {personal.role} at {personal.company} in {personal.location}, building
          an AI-driven SEO platform with Laravel, React and AWS.
        </p>
        <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
          <a
            href="/David_Mallick_CV.pdf"
            download="David_Mallick_CV.pdf"
            className="btn btn-primary"
          >
            Download CV
          </a>
          <a href={`mailto:${personal.email}`} className="btn">
            Email me
          </a>
        </div>
      </div>

      <div className="mt-14 md:mt-16">
        <CareerTimeline />
      </div>
    </div>
  );
}
