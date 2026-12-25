import LoginForm from "@/app/ui/login-form";
import { auth } from "@/auth";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/admin");
  }

  return (
    <main
      id="main-content"
      className="flex flex-1 items-center justify-center bg-soft px-5 dark:bg-ground py-16"
    >
      <div className="w-full max-w-sm">
        <h1 className="display text-[3.25rem]">Presswork</h1>
        <p className="mt-3 text-ink-muted">
          Sign in to write and manage posts.
        </p>
        <div className="panel mt-8">
          <LoginForm />
        </div>
        <Link
          href="/"
          className="link mt-4 inline-flex min-h-11 items-center text-base"
        >
          Go to the public site
        </Link>
      </div>
    </main>
  );
}
