"use client";

import type { TocHeading } from "@/app/lib/toc";
import { useEffect, useState } from "react";

export default function ArticleToc({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string | null>(
    headings[0]?.id ?? null,
  );

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    let frame = 0;

    const updateActive = () => {
      let current = elements[0].id;
      for (const element of elements) {
        if (element.getBoundingClientRect().top <= 140) {
          current = element.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  return (
    <nav aria-label="On this page">
      <p className="text-base font-semibold">On this page</p>
      <ul className="mt-2">
        {headings.map((heading) => {
          const isActive = heading.id === activeId;
          return (
            <li
              key={heading.id}
              className={heading.level === 3 ? "pl-4" : undefined}
            >
              <a
                href={`#${heading.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`block py-1.5 text-base leading-snug transition-colors ${
                  isActive
                    ? "font-medium text-brand-text"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
