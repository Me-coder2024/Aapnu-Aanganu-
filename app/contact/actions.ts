"use server";
import { z } from "zod";
import { getServiceClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/security";
export async function sendEnquiry(_: unknown, form: FormData) {
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(80),
      phone: z.string().regex(/^(?:\+?91)?[6-9]\d{9}$/),
      message: z.string().trim().min(10).max(1000),
      website: z.string().max(0),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      ok: false,
      message:
        "Please enter your name, a valid Indian phone number and a message of at least 10 characters.",
    };
  try {
    if (!(await rateLimit("enquiry", 5)))
      return {
        ok: false,
        message: "Too many requests. Please call us instead.",
      };
    const { website, ...data } = parsed.data;
    void website;
    const { error } = await getServiceClient().from("enquiries").insert(data);
    if (error) throw error;
    return {
      ok: true,
      message: "Your message is saved. Our team will get back to you.",
    };
  } catch {
    return {
      ok: false,
      message: "We could not save your message. Please call +91 8238070191.",
    };
  }
}
