import { createHash } from "node:crypto";
import { headers } from "next/headers";
import prisma from "@/app/lib/prisma";

const MAX_PAIR_ATTEMPTS = 5;
const MAX_EMAIL_ATTEMPTS = 15;
const MAX_IP_ATTEMPTS = 20;
const WINDOW_MS = 15 * 60_000;
const BLOCK_MS = 15 * 60_000;
const STALE_ROW_MS = 24 * 60 * 60_000;
// Probabilistically prune expired rows so unauthenticated random emails cannot
// grow the table indefinitely even between cron runs.
const PRUNE_PROBABILITY = 0.05;

export interface LoginLimitKeys {
  pair: string;
  ip: string;
  email: string;
}

function hashKey(prefix: string, value: string): string {
  return createHash("sha256").update(`${prefix}|${value}`).digest("hex");
}

function attemptKey(ip: string, email: string): string {
  return createHash("sha256").update(`${ip}|${email}`).digest("hex");
}

async function clientIp(): Promise<string> {
  const headerList = await headers();
  // Prefer Vercel's edge-set header so client-supplied headers cannot spoof IPs.
  const vercelForwarded = headerList
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    vercelForwarded ||
    forwarded ||
    headerList.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function loginAttemptKey(email: string): Promise<string> {
  const ip = await clientIp();
  return attemptKey(ip, email.trim().toLowerCase());
}

export async function loginAttemptKeys(email: string): Promise<LoginLimitKeys> {
  const ip = await clientIp();
  const normalizedEmail = email.trim().toLowerCase();
  return {
    pair: attemptKey(ip, normalizedEmail),
    ip: hashKey("ip", ip),
    email: hashKey("email", normalizedEmail),
  };
}

export function blockedLoginMessage(until: Date): string {
  const minutes = Math.max(
    1,
    Math.ceil((until.getTime() - Date.now()) / 60_000),
  );
  return `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}

export async function loginBlockedUntil(
  keyOrKeys: string | LoginLimitKeys,
): Promise<Date | null> {
  const keys =
    typeof keyOrKeys === "string"
      ? [keyOrKeys]
      : [keyOrKeys.pair, keyOrKeys.ip, keyOrKeys.email];

  const rows = await prisma.loginAttempt.findMany({
    where: { key: { in: keys } },
    select: { blockedUntil: true },
  });

  const now = Date.now();
  let latest: Date | null = null;
  for (const row of rows) {
    if (row.blockedUntil && row.blockedUntil.getTime() > now) {
      if (!latest || row.blockedUntil.getTime() > latest.getTime()) {
        latest = row.blockedUntil;
      }
    }
  }
  return latest;
}

async function incrementBucket(
  key: string,
  maxAttempts: number,
  now: Date,
  windowCutoff: Date,
): Promise<void> {
  // One atomic statement: start a new window or increment the current one.
  // Separate read/reset steps undercount when failures arrive in parallel.
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "LoginAttempt" ("key", "count", "windowStart", "updatedAt")
    VALUES (${key}, 1, ${now}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "LoginAttempt"."windowStart" < ${windowCutoff}
        THEN 1 ELSE "LoginAttempt"."count" + 1 END,
      "blockedUntil" = CASE WHEN "LoginAttempt"."windowStart" < ${windowCutoff}
        THEN NULL ELSE "LoginAttempt"."blockedUntil" END,
      "windowStart" = CASE WHEN "LoginAttempt"."windowStart" < ${windowCutoff}
        THEN ${now} ELSE "LoginAttempt"."windowStart" END,
      "updatedAt" = ${now}
    RETURNING "count"
  `;

  if (row && row.count >= maxAttempts) {
    await prisma.loginAttempt.update({
      where: { key },
      data: { blockedUntil: new Date(now.getTime() + BLOCK_MS) },
    });
  }
}

export async function pruneExpiredLoginAttempts(): Promise<number> {
  const now = new Date();
  const staleCutoff = new Date(now.getTime() - STALE_ROW_MS);
  const result = await prisma.loginAttempt.deleteMany({
    where: {
      windowStart: { lt: staleCutoff },
      OR: [{ blockedUntil: null }, { blockedUntil: { lt: now } }],
    },
  });
  return result.count;
}

export async function registerLoginFailure(
  keyOrKeys: string | LoginLimitKeys,
): Promise<void> {
  const now = new Date();
  const windowCutoff = new Date(now.getTime() - WINDOW_MS);

  if (typeof keyOrKeys === "string") {
    await incrementBucket(keyOrKeys, MAX_PAIR_ATTEMPTS, now, windowCutoff);
  } else {
    await Promise.all([
      incrementBucket(keyOrKeys.pair, MAX_PAIR_ATTEMPTS, now, windowCutoff),
      incrementBucket(keyOrKeys.ip, MAX_IP_ATTEMPTS, now, windowCutoff),
      incrementBucket(keyOrKeys.email, MAX_EMAIL_ATTEMPTS, now, windowCutoff),
    ]);
  }

  if (Math.random() < PRUNE_PROBABILITY) {
    await pruneExpiredLoginAttempts().catch((error) => {
      console.error("Failed to prune expired login attempts:", error);
    });
  }
}

export async function clearLoginFailures(
  keyOrKeys: string | LoginLimitKeys,
): Promise<void> {
  const keys =
    typeof keyOrKeys === "string"
      ? [keyOrKeys]
      : [keyOrKeys.pair, keyOrKeys.ip, keyOrKeys.email];
  await prisma.loginAttempt.deleteMany({ where: { key: { in: keys } } });
}
