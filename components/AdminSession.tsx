"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onIdTokenChanged, signOut } from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase/client";
export function AdminSession() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const auth = firebaseAuth();
    return onIdTokenChanged(auth, async (user) => {
      if (!user) return;
      try {
        const token = await user.getIdToken();
        const response = await fetch("/api/admin/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        if (response.status === 403 || response.status === 401)
          router.replace("/admin/login");
      } catch {
        /* Existing verified cookie remains usable until expiry. */
      }
    });
  }, [router]);
  async function logout() {
    setBusy(true);
    await fetch("/api/admin/session", { method: "DELETE" });
    await signOut(firebaseAuth());
    router.replace("/admin/login");
  }
  return (
    <button className="text-link" disabled={busy} onClick={logout}>
      {busy ? "Signing out…" : "Sign out ↗"}
    </button>
  );
}
