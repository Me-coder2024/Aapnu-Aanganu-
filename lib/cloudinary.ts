import "server-only";
import { createHash } from "node:crypto";
export function signCloudinary(params: Record<string, string | number>) {
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!secret) throw new Error("Cloudinary is not configured");
  return createHash("sha256")
    .update(
      Object.entries(params)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v}`)
        .join("&") + secret,
    )
    .digest("hex");
}
export async function cloudinaryRequest(
  action: string,
  params: Record<string, string>,
) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signed = { ...params, timestamp };
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/${action}`,
    {
      method: "POST",
      body: new URLSearchParams({
        ...params,
        timestamp: String(timestamp),
        api_key: process.env.CLOUDINARY_API_KEY!,
        signature: signCloudinary(signed),
      }),
      cache: "no-store",
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error("Cloudinary operation failed. Please retry.");
  return data;
}
