const fs = require("fs");
const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((s) => s.includes("="))
    .map((s) => {
      const i = s.indexOf("=");
      return [s.slice(0, i), s.slice(i + 1).trim()];
    }),
);
(async () => {
  const r = await fetch(
    `https://identitytoolkit.googleapis.com/v1/projects?key=${env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
  );
  const d = await r.json();
  console.log(
    JSON.stringify({
      status: r.status,
      projectId: d.projectId,
      authorizedDomains: d.authorizedDomains,
      error: d.error?.message,
    }),
  );
  const a = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerId: "google.com",
        continueUri: "http://localhost:3000/admin/login",
      }),
    },
  );
  const x = await a.json();
  console.log(
    JSON.stringify({
      googleProviderStatus: a.status,
      provider: x.providerId,
      hasAuthUri: !!x.authUri,
      error: x.error?.message,
    }),
  );
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
