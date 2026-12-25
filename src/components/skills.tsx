import { resumeData } from "@/data/resume";

export function Skills() {
  const { skills } = resumeData;

  const groups = [
    { label: "Languages and frameworks", items: skills.languagesAndFrameworks },
    { label: "Databases and storage", items: skills.databasesAndStorage },
    { label: "Cloud and platforms", items: skills.cloudAndPlatforms },
    { label: "Practices", items: skills.methodologies },
  ];

  return (
    <section id="skills" aria-labelledby="skills-heading" className="bg-soft">
      <div className="wrap grid gap-x-10 gap-y-8 py-16 md:grid-cols-12 md:py-24">
        <h2
          id="skills-heading"
          className="title text-[2.5rem] md:col-span-4"
        >
          Skills
        </h2>
        <dl className="space-y-7 md:col-span-8">
          {groups.map((group) => (
            <div key={group.label}>
              <dt className="text-base text-ink-muted">{group.label}</dt>
              <dd className="mt-1 text-[1.625rem] font-medium leading-snug">
                {group.items.join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
