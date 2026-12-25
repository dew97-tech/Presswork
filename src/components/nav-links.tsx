"use client";

import { navItems } from "@/lib/site-nav";
import { cn } from "@/lib/utils";
import { useActiveSection } from "@/lib/use-active-section";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sectionIds = navItems
  .filter((item) => item.href.startsWith("/#"))
  .map((item) => item.href.slice(2));

export function NavLinks() {
  const pathname = usePathname();
  const activeSection = useActiveSection(sectionIds, pathname === "/");

  return (
    <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
      {navItems.map((item) => {
        const isSection = item.href.startsWith("/#");
        const isActive = isSection
          ? activeSection === item.href.slice(2)
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.name}
            href={item.href}
            aria-current={
              isActive ? (isSection ? "location" : "page") : undefined
            }
            className={cn(
              "inline-flex min-h-11 items-center text-base font-medium decoration-2 underline-offset-[0.4em] transition-colors",
              isActive
                ? "text-brand-text underline"
                : "text-ink-muted hover:text-ink",
            )}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
