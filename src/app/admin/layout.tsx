import { requireAdminSession } from "@/app/lib/admin-auth";
import { signOut } from "@/auth";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ToastProvider } from "@/components/ui/toast";
import { AdminMobileMenu, AdminSidebarNav } from "@/app/ui/admin-nav";
import { ArrowSquareOut } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdminSession();

  const accountActions = (
    <>
      <Link href="/" target="_blank" className="btn btn-sm">
        View site
        <ArrowSquareOut size={16} aria-hidden="true" />
      </Link>
      <form
        action={async () => {
          "use server";
          await signOut();
        }}
      >
        <button type="submit" className="btn btn-sm">
          Sign out
        </button>
      </form>
    </>
  );

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-soft dark:bg-ground lg:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col justify-between overflow-y-auto bg-ground dark:bg-panel px-3 py-5 lg:flex">
        <div>
          <Link
            href="/admin"
            className="title flex min-h-11 items-center px-3 text-2xl"
          >
            Presswork
          </Link>
          <div className="mt-6">
            <AdminSidebarNav />
          </div>
        </div>
        <div className="mt-8 px-1">
          <ThemeToggle />
          <div className="mt-2 flex gap-2">{accountActions}</div>
        </div>
      </aside>

      <header className="sticky top-0 z-40 bg-ground lg:hidden">
        <div className="flex h-14 items-center justify-between px-5">
          <Link
            href="/admin"
            className="title inline-flex min-h-11 items-center text-xl"
          >
            Presswork
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <AdminMobileMenu footer={accountActions} />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="min-w-0 flex-1 px-4 pb-20 pt-7 text-base sm:px-6 lg:px-10 lg:pt-10"
      >
        <div className="mx-auto w-full max-w-[1160px]">
          <ToastProvider>{children}</ToastProvider>
        </div>
      </main>
    </div>
  );
}
