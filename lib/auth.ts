import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ADMIN_COOKIE, verifyFirebaseToken } from "./firebase/server";
import { getServiceClient } from "./supabase/admin";
export const adminIdentity = cache(async () => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  try {
    const identity = await verifyFirebaseToken(token);
    const db = getServiceClient();
    const { data, error } = await db
      .from("admin_access")
      .select("id,email,role")
      .eq("email", identity.email)
      .maybeSingle();
    if (error || !data) return null;
    return {
      identity,
      access: data as { id: string; email: string; role: "owner" | "admin" },
    };
  } catch {
    return null;
  }
});
export async function requireAdmin(owner = false) {
  const admin = await adminIdentity();
  if (!admin) redirect("/admin/login");
  if (owner && admin.access.role !== "owner")
    throw new Error("Only the owner can manage admin access.");
  return {
    db: getServiceClient(),
    user: { id: admin.identity.uid, email: admin.identity.email },
    role: admin.access.role,
  };
}
