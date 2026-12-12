import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyFirebaseToken } from "@/lib/firebase/server";
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();
  try {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!token) throw new Error("No session");
    await verifyFirebaseToken(token);
    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(
      new URL("/admin/login", request.url),
    );
    response.cookies.delete(ADMIN_COOKIE);
    return response;
  }
}
// The proxy verifies identity; each protected page/action also checks the live email access list.
export const config = { matcher: ["/admin/:path*"] };
