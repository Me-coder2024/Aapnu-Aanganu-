"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  type User,
} from "firebase/auth";
import { firebaseAuth, googleProvider } from "@/lib/firebase/client";
import { Brand } from "@/components/Illustration";
async function establishSession(user: User) {
  const token = await user.getIdToken(true);
  const response = await fetch("/api/admin/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Sign-in was not accepted.");
}
function friendlyError(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === "auth/popup-closed-by-user")
    return "Sign-in was cancelled. You can try again when ready.";
  if (code === "auth/unauthorized-domain")
    return "This website domain must be added to Firebase Authentication → Settings → Authorized domains.";
  if (code === "auth/operation-not-allowed")
    return "Enable Google in Firebase Authentication → Sign-in method, then try again.";
  if (code === "auth/network-request-failed")
    return "Google could not be reached. Check your connection and try again.";
  return error instanceof Error
    ? error.message
    : "Google sign-in failed. Please try again.";
}
export default function Login() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getRedirectResult(firebaseAuth())
      .then(async (result) => {
        if (result && active) {
          setBusy(true);
          await establishSession(result.user);
          router.replace("/admin");
          router.refresh();
        }
      })
      .catch((e) => {
        if (active) {
          setError(friendlyError(e));
          setBusy(false);
        }
      });
    return () => {
      active = false;
    };
  }, [router]);
  async function signIn() {
    setBusy(true);
    setError("");
    try {
      const auth = firebaseAuth();
      const result = await signInWithPopup(auth, googleProvider());
      await establishSession(result.user);
      router.replace("/admin");
      router.refresh();
    } catch (e) {
      if ((e as { code?: string }).code === "auth/popup-blocked") {
        await signInWithRedirect(firebaseAuth(), googleProvider());
        return;
      }
      setError(friendlyError(e));
      await signOut(firebaseAuth()).catch(() => {});
      setBusy(false);
    }
  }
  return (
    <main id="main-content" className="login-page form-card">
      <Link href="/" aria-label="Aapnu Aanganu home">
        <Brand compact />
      </Link>
      <span className="eyebrow mt-8">YOUR COURTYARD, BEHIND THE SCENES</span>
      <h1>Welcome back.</h1>
      <p>Sign in with the Google email that has been granted admin access.</p>
      <button className="button google-signin" disabled={busy} onClick={signIn}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.4Z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.7 0 5-1 6.6-2.4L15.4 17c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6A10 10 0 0 0 12 22Z"
          />
          <path
            fill="#FBBC05"
            d="M6.4 13.8a6 6 0 0 1 0-3.6V7.6H3.1a10 10 0 0 0 0 8.8Z"
          />
          <path
            fill="#EA4335"
            d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.8A9.5 9.5 0 0 0 12 2a10 10 0 0 0-8.9 5.6l3.3 2.6C7.2 7.8 9.4 6 12 6Z"
          />
        </svg>
        {busy ? "Signing in…" : "Continue with Google"}
      </button>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
      <p className="text-xs">
        Access is managed by the restaurant owner. Your Google password is never
        shared with this website.
      </p>
      <Link className="text-link" href="/">
        Back to the courtyard ↗
      </Link>
    </main>
  );
}
