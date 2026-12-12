import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  verifyFirebaseToken,
  verifyFirebaseAccount,
} from "@/lib/firebase/server";
import { getServiceClient } from "@/lib/supabase/admin";
import { rateLimit, sameOrigin } from "@/lib/security";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const raw = await request.text();
    if (raw.length > 12000)
      return NextResponse.json(
        { error: "Invalid sign-in response" },
        { status: 413 },
      );
    const { token } = z
      .object({ token: z.string().min(100).max(10000) })
      .parse(JSON.parse(raw));
    if (!(await rateLimit("google-login", 30, 900)))
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please try again in 15 minutes." },
        { status: 429 },
      );
    const identity = await verifyFirebaseToken(token);
    await verifyFirebaseAccount(token, identity.authTime);
    const { data, error } = await getServiceClient()
      .from("admin_access")
      .select("role")
      .eq("email", identity.email)
      .maybeSingle();
    if (error) throw new Error("Admin access is temporarily unavailable.");
    if (!data)
      return NextResponse.json(
        {
          error:
            "This Google email does not have admin access. Ask the owner to add your email.",
        },
        { status: 403 },
      );
    const response = NextResponse.json({
      ok: true,
      email: identity.email,
      role: data.role,
    });
    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.max(
        0,
        Math.min(3600, identity.expiresAt - Math.floor(Date.now() / 1000)),
      ),
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Google sign-in could not be verified. Please try again." },
      { status: 401 },
    );
  }
}
export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_COOKIE);
  return response;
}
