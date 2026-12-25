"use client";

import { cn } from "@/lib/utils";
import { List, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const groups = [
  {
    label: "Write",
    items: [
      { name: "Articles", href: "/admin" },
      { name: "New post", href: "/admin/new" },
    ],
  },
  {
    label: "Research",
    items: [
      { name: "Keywords", href: "/admin/keywords" },
      { name: "Search Console", href: "/admin/search-console" },
    ],
  },
  {
    label: "Set up",
    items: [
      { name: "Settings", href: "/admin/settings" },
      { name: "Prompts", href: "/admin/prompts" },
    ],
  },
];

function isCurrent(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin" || pathname.startsWith("/admin/edit");
  }
  return pathname.startsWith(href);
}

function NavGroups({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="meta px-3">{group.label}</p>
          <ul className="mt-1">
            {group.items.map((item) => {
              const active = isCurrent(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded px-3 text-base font-medium transition-colors lg:min-h-10",
                      active
                        ? "bg-brand-soft text-brand-text"
                        : "text-ink-muted hover:bg-hover hover:text-ink",
                    )}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminSidebarNav() {
  return <NavGroups />;
}

export function AdminMobileMenu({ footer }: { footer: React.ReactNode }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = openPath === pathname;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenPath(null);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpenPath(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="admin-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="btn btn-icon -mr-2.5 text-ink"
      >
        {open ? (
          <X size={22} aria-hidden="true" />
        ) : (
          <List size={22} aria-hidden="true" />
        )}
      </button>
      {open ? (
        <div
          id="admin-menu"
          className="menu-in absolute inset-x-0 top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain bg-ground px-2 pb-5 pt-3 shadow-float"
        >
          <NavGroups onNavigate={() => setOpenPath(null)} />
          <div className="mt-5 flex flex-wrap items-center gap-2 px-3">
            {footer}
          </div>
        </div>
      ) : null}
    </>
  );
}
