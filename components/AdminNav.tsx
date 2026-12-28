"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function AdminNav({ owner }: { owner: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin navigation">
      {[
        "Dashboard",
        "Bookings",
        "Enquiries",
        "Gallery",
        "Packages",
        "Content",
        "Analytics",
        ...(owner ? ["Users"] : []),
      ].map((name, i) => {
        const href = i ? `/admin/${name.toLowerCase()}` : "/admin";
        return (
          <Link
            className={path === href ? "active" : ""}
            href={href}
            key={name}
          >
            {name}
          </Link>
        );
      })}
      <Link href="/">View website ↗</Link>
    </nav>
  );
}
