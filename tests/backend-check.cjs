const fs = require("fs");
const { createClient } = require("@supabase/supabase-js");
const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((s) => s.includes("="))
    .map((s) => {
      const i = s.indexOf("=");
      return [s.slice(0, i), s.slice(i + 1).trim()];
    }),
);
(async () => {
  const admin = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
  const anon = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false } },
  );
  for (const [name, db, table] of [
    ["public menu", anon, "menu_items"],
    ["private bookings", anon, "bookings"],
    ["private profiles", anon, "admin_profiles"],
  ]) {
    const { data, error } = await db.from(table).select("id");
    console.log(name, { rows: data?.length, error: error?.message });
  }
  const report = await admin.rpc("analytics_report", {
    p_from: new Date(Date.now() - 86400000).toISOString(),
    p_to: new Date().toISOString(),
  });
  console.log("analytics report", {
    overview: report.data?.overview,
    error: report.error,
  });
  const key = "verification:" + require("crypto").randomUUID();
  const results = await Promise.all(
    Array.from({ length: 7 }, () =>
      admin.rpc("consume_rate_limit", {
        p_key: key,
        p_limit: 5,
        p_seconds: 60,
      }),
    ),
  );
  console.log("atomic limit", {
    accepted: results.filter((r) => r.data === true).length,
    rejected: results.filter((r) => r.data === false).length,
    errors: results.map((r) => r.error).filter(Boolean),
  });
  await admin.from("request_limits").delete().eq("key", key);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
