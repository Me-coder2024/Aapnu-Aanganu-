"use server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { schemas, validateSetting, type AdminTable } from "@/lib/admin-schemas";
import { getServiceClient } from "@/lib/supabase/admin";
import { cloudinaryRequest } from "@/lib/cloudinary";
export async function saveRecord(
  table: AdminTable,
  id: string | null,
  input: unknown,
) {
  try {
    const { db } = await requireAdmin();
    if (!Object.hasOwn(schemas, table)) throw new Error("Unknown module");
    const data: Record<string, unknown> = schemas[table].parse(input);
    if (table === "site_settings") {
      const s = data as { key: string; value: unknown };
      validateSetting(s.key, s.value);
    }
    if (id) z.uuid().parse(id);
    if (!id && ["bookings", "enquiries"].includes(table))
      throw new Error("Use the public request form");
    const query = id
      ? db.from(table).update(data).eq("id", id)
      : db.from(table).insert(data);
    const { error } = await query;
    if (error) throw error;
    revalidateTag("content", { expire: 0 });
    return { ok: true, message: "Saved." };
  } catch (e) {
    return {
      ok: false,
      message:
        e instanceof z.ZodError
          ? e.issues.map((x) => `${x.path.join(".")}: ${x.message}`).join(";")
          : e instanceof Error
            ? e.message
            : "Could not save.",
    };
  }
}
export async function deleteRecord(table: AdminTable, id: string) {
  try {
    const { db } = await requireAdmin();
    if (
      !Object.hasOwn(schemas, table) ||
      ["bookings", "enquiries"].includes(table)
    )
      throw new Error("This record cannot be deleted here");
    z.uuid().parse(id);
    if (table === "gallery_images") {
      const { data, error } = await db
        .from(table)
        .select("cloudinary_public_id")
        .eq("id", id)
        .single();
      if (error) throw error;
      await cloudinaryRequest("destroy", {
        public_id: data.cloudinary_public_id,
        invalidate: "true",
      });
    }
    const { error } = await db.from(table).delete().eq("id", id);
    if (error) throw error;
    revalidateTag("content", { expire: 0 });
    return { ok: true, message: "Deleted." };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not delete.",
    };
  }
}
export async function grantAdminAccess(rawEmail: string) {
  try {
    const { user } = await requireAdmin(true);
    const email = z.email().parse(rawEmail.trim().toLowerCase());
    const { error } = await getServiceClient()
      .from("admin_access")
      .insert({ email, role: "admin", granted_by: user.email });
    if (error) {
      if (error.code === "23505")
        return { ok: false, message: "This email already has access." };
      throw error;
    }
    return {
      ok: true,
      message:
        "Admin access granted. They can now sign in with this Google email.",
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Could not grant access.",
    };
  }
}
export async function revokeAdminAccess(id: string) {
  try {
    await requireAdmin(true);
    z.uuid().parse(id);
    const { error } = await getServiceClient()
      .from("admin_access")
      .delete()
      .eq("id", id)
      .eq("role", "admin");
    if (error) throw error;
    return { ok: true, message: "Admin access revoked immediately." };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Could not revoke access.",
    };
  }
}
export async function journey(session: string) {
  const { db } = await requireAdmin();
  z.uuid().parse(session);
  const { data, error } = await db
    .from("analytics_events")
    .select("created_at,event_type,page_path,section_id,metadata")
    .eq("session_id", session)
    .order("created_at")
    .limit(200);
  if (error) throw error;
  return data;
}
