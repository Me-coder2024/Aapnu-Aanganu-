import "server-only";
import { requireAdmin } from "./auth";
import type { Report } from "@/components/AdminAnalytics";
export function reportDates(query: Record<string, string | undefined>) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const days = Math.min(365, Math.max(1, Number(query.days) || 7));
  const to = /^\d{4}-\d{2}-\d{2}$/.test(query.to || "") ? query.to! : today;
  const from = /^\d{4}-\d{2}-\d{2}$/.test(query.from || "")
    ? query.from!
    : new Date(new Date(`${to}T00:00:00Z`).getTime() - (days - 1) * 86400000)
        .toISOString()
        .slice(0, 10);
  return { from, to };
}
export async function getReport(query: Record<string, string | undefined>) {
  const { db } = await requireAdmin();
  const { from, to } = reportDates(query);
  const end = new Date(
    new Date(`${to}T00:00:00+05:30`).getTime() + 86400000,
  ).toISOString();
  const { data, error } = await db.rpc("analytics_report", {
    p_from: `${from}T00:00:00+05:30`,
    p_to: end,
  });
  if (error)
    throw new Error(
      "Analytics is unavailable. Apply the database migration and retry.",
    );
  return { report: data as Report, from, to };
}
