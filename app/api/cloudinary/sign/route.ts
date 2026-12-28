import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { cloudinaryConfig, signCloudinary } from "@/lib/cloudinary";
import { sameOrigin } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!sameOrigin(req))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    await requireAdmin();
    const { apiKey, cloudName } = cloudinaryConfig();
    if (!apiKey || !cloudName)
      throw new Error("Missing Cloudinary configuration");
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { timestamp, public_id: `aapnu/${randomUUID()}` };
    return NextResponse.json({
      ...params,
      signature: signCloudinary(params),
      apiKey,
      cloudName,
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
