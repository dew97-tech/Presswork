import { MobileMenu } from "@/components/mobile-menu";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-ground">
      <div className="wrap relative flex h-16 items-center justify-between">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-lg font-semibold"
        >
          David Dew Mallick
        </Link>

        <div className="flex items-center gap-1 md:gap-6">
          <NavLinks />
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
