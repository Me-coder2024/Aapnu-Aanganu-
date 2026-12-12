import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { signCloudinary } from "@/lib/cloudinary";
import { sameOrigin } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!sameOrigin(req))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    await requireAdmin();
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { timestamp, public_id: `aapnu/${randomUUID()}` };
    return NextResponse.json({
      ...params,
      signature: signCloudinary(params),
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Admin access and configured Cloudinary credentials are required",
      },
      { status: 403 },
    );
  }
}
