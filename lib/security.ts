import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getServiceClient } from "./supabase/admin";
export async function ipHash() {
  const salt = process.env.ANALYTICS_SALT;
  if (!salt) throw new Error("ANALYTICS_SALT is required");
  const h = await headers();
  const ip = (
    h.get("x-vercel-forwarded-for") ||
    h.get("x-forwarded-for") ||
    "local"
  )
    .split(",")[0]
    .trim();
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}
export async function rateLimit(scope: string, limit: number, seconds = 3600) {
  const { data, error } = await getServiceClient().rpc("consume_rate_limit", {
    p_key: `${scope}:${await ipHash()}`,
    p_limit: limit,
    p_seconds: seconds,
  });
  if (error)
    throw new Error("Request protection is unavailable. Please try again.");
  return data === true;
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return (
      new URL(origin).host === request.headers.get("host") ||
      origin === new URL(request.url).origin ||
      origin === process.env.NEXT_PUBLIC_SITE_URL
    );
  } catch {
    return false;
  }
}
