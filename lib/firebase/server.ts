import "server-only";
import { createRemoteJWKSet } from "jose";
import { verifyGoogleJwt } from "./claims";
const googleKeys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);
export const ADMIN_COOKIE = "aa_admin_session";
export async function verifyFirebaseToken(token: string) {
  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!project) throw new Error("Firebase project is not configured.");
  return verifyGoogleJwt(token, project, googleKeys);
}
// Run at sign-in/refresh, so disabled users and revoked Firebase refresh sessions cannot establish a new app session.
export async function verifyFirebaseAccount(token: string, authTime: number) {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("Firebase API key is missing.");
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
      cache: "no-store",
    },
  );
  const data = await response.json();
  const user = data.users?.[0];
  if (
    !response.ok ||
    !user ||
    user.disabled ||
    Number(user.validSince || 0) > authTime
  )
    throw new Error(
      "This Google session is no longer valid. Please sign in again.",
    );
}
