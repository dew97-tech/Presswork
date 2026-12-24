import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function requireAdminSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }
  return session;
}
