"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { type SiteInfo, phoneHref } from "@/lib/settings";
import { Brand } from "./Illustration";
export function SiteHeader({ info }: { info: SiteInfo }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (path.startsWith("/admin")) return null;
  return (
    <header className="site-header">
      <div className="utility wrap">
        <span>
          <a href={phoneHref(info.phones[0])}>Call us</a> ·{" "}
          <a href={info.mapUrl} target="_blank" rel="noreferrer">
            Directions ↗
          </a>
        </span>
        <span>VENIYAPURA, NEAR PADRA · VADODARA</span>
      </div>
      <nav className="main-nav wrap" aria-label="Main navigation">
        <div className={`nav-links ${open ? "open" : ""}`}>
          <Link href="/menu" onClick={() => setOpen(false)}>
            Menu
          </Link>
          <Link href="/gallery" onClick={() => setOpen(false)}>
            Gallery
          </Link>
          <Link href="/group-booking" onClick={() => setOpen(false)}>
            Group booking
          </Link>
        </div>
        <Link className="nav-brand" href="/" aria-label="Aapnu Aanganu home">
          <Brand compact />
        </Link>
        <div className="nav-actions">
          <a className="button" href={phoneHref(info.phones[0])}>
            Call us ↗
          </a>
          <Link className="button" href="/group-booking" data-cta="nav-booking">
            Book a table ↗
          </Link>
        </div>
        <button
          className="mobile-menu button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? "Close" : "Menu"} ☰
        </button>
      </nav>
    </header>
  );
}
