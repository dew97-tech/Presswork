import { resumeData } from "@/data/resume";
import Link from "next/link";

const legalLinks = [
  { name: "Privacy", href: "/privacy" },
  { name: "Terms", href: "/terms" },
  { name: "Cookies", href: "/cookies" },
];

export function Footer() {
  const { personal } = resumeData;

  return (
    <footer id="contact" className="bg-soft">
      <div className="wrap py-14 md:py-20">
        <h2 className="text-lg text-ink-muted">Contact</h2>
        <a
          href={`mailto:${personal.email}`}
          className="title mt-2 inline-flex min-h-11 items-center text-[clamp(1.125rem,5.8vw,3.25rem)] decoration-2 underline-offset-[0.18em] transition-colors hover:text-brand-text hover:underline"
        >
          {personal.email}
        </a>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 text-base md:mt-14">
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <a
                href={personal.github}
                target="_blank"
                rel="noreferrer"
                className="link inline-flex min-h-11 items-center"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href={personal.linkedin}
                target="_blank"
                rel="noreferrer"
                className="link inline-flex min-h-11 items-center"
              >
                LinkedIn
              </a>
            </li>
          </ul>
          <ul className="flex flex-wrap items-center gap-x-6 text-ink-muted">
            <li>
              {new Date().getFullYear()} {personal.name}
            </li>
            {legalLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
