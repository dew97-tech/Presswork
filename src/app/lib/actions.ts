"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import {
  blockedLoginMessage,
  loginAttemptKeys,
  loginBlockedUntil,
} from "@/app/lib/login-guard";

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  const email = String(formData.get("email") ?? "");
  const keys = await loginAttemptKeys(email);
  const blockedUntil = await loginBlockedUntil(keys);

  if (blockedUntil) {
    return blockedLoginMessage(blockedUntil);
  }

  try {
    await signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      return error.type === "CredentialsSignin"
        ? "Invalid credentials."
        : "Something went wrong.";
    }
    throw error;
  }
}
