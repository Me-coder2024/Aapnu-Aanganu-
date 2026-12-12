"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="login-page form-card">
      <h1>Something needs attention.</h1>
      <p>
        We couldn’t load this admin page. Check your connection and admin
        access, then try again.
      </p>
      <button className="button" onClick={reset}>
        Try again
      </button>{" "}
      <Link href="/admin/login">Sign in</Link>
    </main>
  );
}
