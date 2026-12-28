"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type SiteInfo, phoneHref } from "@/lib/settings";
import { Brand } from "./Illustration";
export function SiteFooter({ info }: { info: SiteInfo }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <>
      <footer id="footer" className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <Link href="/" aria-label="Home">
              <Brand compact />
            </Link>
            <p>
              A little closer to the fields.
              <br />A little closer to each other.
              <br />A whole lot of Gujarat.
            </p>
          </div>
          <div>
            <span className="eyebrow">Come on over</span>
            <Link href="/about">Our story</Link>
            <Link href="/packages">Our packages</Link>
            <Link href="/gallery">A look around</Link>
          </div>
          <div>
            <span className="eyebrow">Make a plan</span>
            <Link href="/group-booking">Book a Package</Link>
            <Link href="/contact">Find us & contact</Link>
            <Link href="/privacy">Privacy policy</Link>
          </div>
          <div>
            <span className="eyebrow">At home in Veniyapura</span>
            <p>{info.address}</p>
            {info.phones.map((p) => (
              <a href={phoneHref(p)} key={p}>
                +91 {p}
              </a>
            ))}
            {info.instagram && (
              <a
                href={info.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                Instagram ↗
              </a>
            )}
          </div>
        </div>
        <div className="footer-meta wrap">
          <span>© {new Date().getFullYear()} Aapnu Aanganu</span>
          <span>MADE WITH WARMTH. SERVED WITH LOVE.</span>
        </div>
        <div className="marquee" aria-hidden="true">
          <div>
            Gujarati Thali & Farm Café · Gujarati Thali & Farm Café ·&nbsp;
          </div>
        </div>
      </footer>
      <nav className="mobile-bottom" aria-label="Quick contact">
        <a href={phoneHref(info.phones[0])}>Call ↗</a>
        <a href={`https://wa.me/${info.whatsapp}`}>WhatsApp ↗</a>
        <Link href="/group-booking" data-cta="mobile-booking">
          Book a Package ↗
        </Link>
      </nav>
    </>
  );
}
