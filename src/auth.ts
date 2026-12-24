import { createHash, timingSafeEqual } from "node:crypto";
import prisma from "@/app/lib/prisma";
import {
  clearLoginFailures,
  loginAttemptKeys,
  loginBlockedUntil,
  registerLoginFailure,
} from "@/app/lib/login-guard";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { authConfig } from "./auth.config";

const MIN_BOOTSTRAP_PASSWORD_LENGTH = 12;
// Fixed cost-10 bcrypt hash used when a user does not exist so response timing
// matches the password check path for real accounts.
const DUMMY_PASSWORD_HASH =
  "$2b$10$Cs/gn.0imehOpERKej3IuO5J5yoIaV3p8YTBMClSBggff3e14mCHS";

function safeEqualText(a: string, b: string): boolean {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

async function getUser(email: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    return user;
  } catch (error) {
    console.error("Failed to fetch user:", error);
    throw new Error("Failed to fetch user.");
  }
}

async function bootstrapAdmin(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error(
      "Refusing to bootstrap an admin: ADMIN_EMAIL and ADMIN_PASSWORD must both be set.",
    );
    return null;
  }

  if (adminPassword.length < MIN_BOOTSTRAP_PASSWORD_LENGTH) {
    console.error(
      `Refusing to bootstrap an admin: ADMIN_PASSWORD must be at least ${MIN_BOOTSTRAP_PASSWORD_LENGTH} characters.`,
    );
    return null;
  }

  const emailMatches = safeEqualText(email, adminEmail);
  const passwordMatches = safeEqualText(password, adminPassword);
  if (!emailMatches || !passwordMatches) {
    console.error("Rejected an admin bootstrap attempt from a non-matching email.");
    return null;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name: "Admin",
    },
  });
}

export const { auth, signIn, signOut, handlers: { GET, POST } } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials);

        if (!parsedCredentials.success) {
          return null;
        }

        const { email, password } = parsedCredentials.data;
        const keys = await loginAttemptKeys(email);

        if (await loginBlockedUntil(keys)) {
          return null;
        }

        const userCount = await prisma.user.count();

        if (userCount === 0) {
          const admin = await bootstrapAdmin(email, password);
          if (!admin) {
            await registerLoginFailure(keys);
            return null;
          }

          await clearLoginFailures(keys);
          return admin;
        }

        const user = await getUser(email);
        const passwordsMatch = await bcrypt.compare(
          password,
          user?.password ?? DUMMY_PASSWORD_HASH,
        );
        if (!user?.password || !passwordsMatch) {
          await registerLoginFailure(keys);
          return null;
        }

        await clearLoginFailures(keys);
        return user;
      },
    }),
  ],
});
