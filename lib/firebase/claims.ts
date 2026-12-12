import { jwtVerify, type JWTVerifyGetKey, type JWTPayload } from "jose";
export type GoogleIdentity = {
  uid: string;
  email: string;
  name: string;
  expiresAt: number;
  authTime: number;
};
export function googleIdentity(payload: JWTPayload): GoogleIdentity {
  const firebase = payload.firebase as
    | { sign_in_provider?: string }
    | undefined;
  if (
    !payload.sub ||
    payload.sub.length > 128 ||
    typeof payload.email !== "string" ||
    payload.email_verified !== true ||
    firebase?.sign_in_provider !== "google.com" ||
    typeof payload.exp !== "number" ||
    typeof payload.auth_time !== "number" ||
    payload.auth_time > Date.now() / 1000 + 30
  )
    throw new Error("A verified Google account is required.");
  return {
    uid: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name: typeof payload.name === "string" ? payload.name : payload.email,
    expiresAt: payload.exp,
    authTime: payload.auth_time,
  };
}
export async function verifyGoogleJwt(
  token: string,
  projectId: string,
  key: JWTVerifyGetKey,
) {
  const { payload } = await jwtVerify(token, key, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "iat", "sub", "auth_time"],
    clockTolerance: 30,
    maxTokenAge: "65m",
  });
  return googleIdentity(payload);
}
