"use server";
import { cookies } from "next/headers";
import { randomBytes, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { makeBookingSchema } from "@/lib/booking/schema";
import { getServiceClient } from "@/lib/supabase/admin";
import { ipHash, rateLimit } from "@/lib/security";
export type SubmitResult =
  | {
      ok: true;
      reference: string;
      token: string;
      whatsappNumber: string;
      whatsappSummary: {
        name: string;
        phone: string;
        date: string;
        slot: string;
        guests: number;
        occasion: string;
        seating: string;
        notes?: string;
      };
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };
export async function submitBooking(form: FormData): Promise<SubmitResult> {
  const jar = await cookies();
  const parsed = makeBookingSchema(10, 10000).safeParse(
    Object.fromEntries(form),
  );
  if (!parsed.success)
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((i) => [String(i.path[0]), i.message]),
      ),
    };
  try {
    if (!(await rateLimit("booking", 5)))
      return {
        ok: false,
        error: "Too many requests. Please try again later or call us.",
      };
    const db = getServiceClient();
    const { data: settings, error: settingsError } = await db
      .from("site_settings")
      .select("key,value")
      .in("key", ["booking", "whatsapp"]);
    if (settingsError) throw settingsError;
    const rules = settings?.find((s) => s.key === "booking")?.value || {};
    const data = parsed.data;
    if (
      data.guests < (rules.min_guests || 10) ||
      data.guests > (rules.max_guests || 150)
    )
      return {
        ok: false,
        error: `Please choose between ${rules.min_guests || 10} and ${rules.max_guests || 150} guests.`,
      };
    if (
      Array.isArray(rules.blocked_dates) &&
      rules.blocked_dates.includes(data.eventDate)
    )
      return {
        ok: false,
        error: "That date is unavailable. Please choose another date.",
      };
    let visitor: string | null = null;
    let session: string | null = null;
    if (jar.get("aa_consent")?.value === "yes") {
      const vid = jar.get("aa_visitor")?.value;
      const sid = jar.get("aa_session")?.value;
      if (z.uuid().safeParse(vid).success) {
        const { data: v } = await db
          .from("visitors")
          .select("id")
          .eq("id", vid!)
          .maybeSingle();
        visitor = v?.id || null;
      }
      if (visitor && z.uuid().safeParse(sid).success) {
        const { data: s } = await db
          .from("sessions")
          .select("id")
          .eq("id", sid!)
          .eq("visitor_id", visitor)
          .maybeSingle();
        session = s?.id || null;
      }
    }
    const reference = `AA-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
    const { error } = await db.from("bookings").insert({
      reference,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      event_date: data.eventDate,
      time_slot: data.timeSlot,
      guests: data.guests,
      occasion: data.occasion,
      seating_pref: data.seating,
      menu_pref: data.menuPref || null,
      notes: data.notes || null,
      source: "website",
      ip_hash: await ipHash(),
      visitor_id: visitor,
      session_id: session,
    });
    if (error) throw error;
    const token = createHmac("sha256", process.env.ANALYTICS_SALT!)
      .update(reference)
      .digest("hex");
    return {
      ok: true,
      reference,
      token,
      whatsappNumber: String(
        settings?.find((s) => s.key === "whatsapp")?.value?.number ||
          "918238070191",
      ),
      whatsappSummary: {
        name: data.name,
        phone: data.phone,
        date: data.eventDate,
        slot: data.timeSlot,
        guests: data.guests,
        occasion: data.occasion,
        seating: data.seating,
        notes: data.notes,
      },
    };
  } catch (error) {
    console.error(
      "Booking save failed",
      error instanceof Error ? error.message : "database error",
    );
    return {
      ok: false,
      error:
        "We could not save your request. Please try again or call +91 8238070191.",
    };
  }
}
export async function markWhatsAppOpened(reference: string, token: string) {
  if (
    !/^AA-\d{4}-[A-F0-9]{10}$/.test(reference) ||
    !/^[a-f0-9]{64}$/.test(token)
  )
    return;
  const expected = createHmac("sha256", process.env.ANALYTICS_SALT!)
    .update(reference)
    .digest();
  if (!timingSafeEqual(expected, Buffer.from(token, "hex"))) return;
  await getServiceClient()
    .from("bookings")
    .update({ whatsapp_opened: true })
    .eq("reference", reference);
}
