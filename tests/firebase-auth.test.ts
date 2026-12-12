import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT, createLocalJWKSet, exportJWK } from "jose";
import { verifyGoogleJwt } from "../lib/firebase/claims";
const project = "belamam-6c8b4";
test("Firebase verification", async (suite) => {
const pair = await generateKeyPair("RS256");
const pub = await exportJWK(pair.publicKey);
pub.kid = "test-google-key";
pub.alg = "RS256";
const keys = createLocalJWKSet({ keys: [pub] });
async function token(patch: Record<string, unknown> = {}) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    email: "Me.Coder.In@gmail.com",
    email_verified: true,
    firebase: { sign_in_provider: "google.com" },
    auth_time: now,
    sub: "google-user-id",
    iat: now,
    exp: now + 3600,
    iss: `https://securetoken.google.com/${project}`,
    aud: project,
    ...patch,
  })
    .setProtectedHeader({ alg: "RS256", kid: "test-google-key" })
    .sign(pair.privateKey);
}
await suite.test("accepts a correctly signed Google identity for this Firebase project", async () => {
  const user = await verifyGoogleJwt(await token(), project, keys);
  assert.equal(user.email, "me.coder.in@gmail.com");
  assert.equal(user.uid, "google-user-id");
});
await suite.test("rejects expired, wrong-project, unverified and non-Google identities", async () => {
  for (const patch of [
    { exp: 1 },
    { aud: "another-project" },
    { iss: "https://attacker.example" },
    { email_verified: false },
    { firebase: { sign_in_provider: "password" } },
    { sub: "" },
    { auth_time: Math.floor(Date.now() / 1000) + 3600 },
  ]) {
    const value = await token(patch);
    await assert.rejects(() => verifyGoogleJwt(value, project, keys));
  }
});

await suite.test("rejects forged signatures", async () => {
  const other = await generateKeyPair("RS256");
  const value = await new SignJWT({})
    .setProtectedHeader({ alg: "RS256", kid: "test-google-key" })
    .sign(other.privateKey);
  await assert.rejects(() => verifyGoogleJwt(value, project, keys));
});
await suite.test("does not trust role claims from tokens", async () => {
  const identity = await verifyGoogleJwt(
    await token({ role: "owner" }),
    project,
    keys,
  );
  assert.equal("role" in identity, false);
});

});
