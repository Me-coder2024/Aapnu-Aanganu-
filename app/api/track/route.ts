import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { getServiceClient } from "@/lib/supabase/admin";
import { adminIdentity } from "@/lib/auth";
import { ADMIN_COOKIE } from "@/lib/firebase/server";
import { ipHash, rateLimit, sameOrigin } from "@/lib/security";
const kinds = [
  "page_view",
  "page_exit",
  "section_view",
  "section_exit",
  "scroll_depth",
  "click_call",
  "click_whatsapp",
  "click_directions",
  "click_instagram",
  "cta_click",
  "gallery_open",
  "gallery_filter",
  "carousel_interaction",
  "menu_view",
  "menu_item_view",
  "booking_started",
  "booking_field_error",
  "booking_submitted",
  "whatsapp_redirect",
  "enquiry_submitted",
  "outbound_click",
  "heartbeat",
] as const;
const metadataSchema = z.object({
  section_id: z.string().max(80).optional(),
  element_id: z.string().max(160).optional(),
  depth: z
    .union([z.literal(25), z.literal(50), z.literal(75), z.literal(100)])
    .optional(),
  time_on_page: z.number().min(0).max(86400).optional(),
  dwell_seconds: z.number().min(0).max(86400).optional(),
  direction: z.string().max(30).optional(),
  category: z.string().max(30).optional(),
  label: z.string().max(100).optional(),
  field: z.string().max(80).optional(),
});
const schema = z.object({
  events: z
    .array(
      z.object({
        event_type: z.enum(kinds),
        page_path: z.string().max(300).startsWith("/"),
        metadata: metadataSchema.default({}),
      }),
    )
    .max(20),
  referrer: z.string().max(500).default(""),
  utm: z
    .object({
      source: z.string().max(120).nullable(),
      medium: z.string().max(120).nullable(),
      campaign: z.string().max(120).nullable(),
    })
    .optional(),
});
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse(null, { status: 403 });
  if (req.cookies.get("aa_consent")?.value !== "yes")
    return new NextResponse(null, { status: 204 });
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawler|spider|headless/i.test(ua))
    return new NextResponse(null, { status: 204 });
  try {
    const raw = await req.text();
    if (raw.length > 16000) return new NextResponse(null, { status: 413 });
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) return new NextResponse(null, { status: 400 });
    const db = getServiceClient();
    if (req.cookies.has(ADMIN_COOKIE) && (await adminIdentity()))
      return new NextResponse(null, { status: 204 });
    if (!(await rateLimit("track", 240, 60)))
      return new NextResponse(null, { status: 429 });
    let visitor = req.cookies.get("aa_visitor")?.value;
    let session = req.cookies.get("aa_session")?.value;
    if (!z.uuid().safeParse(visitor).success) visitor = randomUUID();
    if (!z.uuid().safeParse(session).success) session = randomUUID();
    const events = parsed.data.events
      .filter((e) => !e.page_path.startsWith("/admin"))
      .map((e) => ({
        ...e,
        page_path: e.page_path.split("?")[0],
        metadata: e.metadata,
      }));
    const info = {
      ip_hash: await ipHash(),
      country: req.headers.get("x-vercel-ip-country"),
      region: req.headers.get("x-vercel-ip-country-region"),
      city: req.headers.get("x-vercel-ip-city"),
      device_type: /mobile|android|iphone/i.test(ua)
        ? "mobile"
        : /ipad|tablet/i.test(ua)
          ? "tablet"
          : "desktop",
      os: /windows/i.test(ua)
        ? "Windows"
        : /android/i.test(ua)
          ? "Android"
          : /iphone|ipad/i.test(ua)
            ? "iOS"
            : /macintosh/i.test(ua)
              ? "macOS"
              : "Other",
      browser: /edg/i.test(ua)
        ? "Edge"
        : /chrome/i.test(ua)
          ? "Chrome"
          : /firefox/i.test(ua)
            ? "Firefox"
            : /safari/i.test(ua)
              ? "Safari"
              : "Other",
      language: (req.headers.get("accept-language") || "")
        .split(",")[0]
        .slice(0, 30),
      referrer: parsed.data.referrer,
      utm: parsed.data.utm || {},
    };
    const { error } = await db.rpc("ingest_analytics", {
      p_visitor: visitor,
      p_session: session,
      p_events: events,
      p_info: info,
    });
    if (error) {
      console.error("Analytics ingestion failed", error.code);
      return new NextResponse(null, { status: 503 });
    }
    const res = new NextResponse(null, { status: 204 });
    const options = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
    };
    res.cookies.set("aa_visitor", visitor!, { ...options, maxAge: 31536000 });
    res.cookies.set("aa_session", session!, { ...options, maxAge: 1800 });
    return res;
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return new NextResponse(null, { status: 403 });
  const res = new NextResponse(null, { status: 204 });
  res.cookies.delete("aa_visitor");
  res.cookies.delete("aa_session");
  return res;
}
