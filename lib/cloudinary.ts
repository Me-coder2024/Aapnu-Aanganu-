import "server-only";
import { createHash } from "node:crypto";
export function signCloudinary(params: Record<string, string | number>) {
  const { secret } = cloudinaryConfig();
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
  const { cloudName, apiKey } = cloudinaryConfig();
  if (!cloudName || !apiKey)
    throw new Error("Missing Cloudinary configuration");
  const timestamp = Math.floor(Date.now() / 1000);
  const signed = { ...params, timestamp };
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/${action}`,
    {
      method: "POST",
      body: new URLSearchParams({
        ...params,
        timestamp: String(timestamp),
        api_key: apiKey,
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

// Keep legacy deployments working while switching to the single server-side URL.
export function cloudinaryConfig() {
  const raw = process.env.CLOUDINARY_URL;
  if (!raw)
    return {
      cloudName:
        process.env.CLOUDINARY_CLOUD_NAME ||
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
      secret: process.env.CLOUDINARY_API_SECRET,
    };
  try {
    const url = new URL(raw);
    if (
      url.protocol !== "cloudinary:" ||
      !url.username ||
      !url.password ||
      !/^[a-z0-9_-]+$/i.test(url.hostname)
    )
      throw Error();
    return {
      cloudName: url.hostname,
      apiKey: decodeURIComponent(url.username),
      secret: decodeURIComponent(url.password),
    };
  } catch {
    throw new Error("Invalid CLOUDINARY_URL");
  }
}
