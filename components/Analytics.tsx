"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
export function Analytics() {
  const path = usePathname();
  const [consent, setConsent] = useState<string | null>("loading");
  useEffect(() => setConsent(localStorage.getItem("aa-consent")), []);
  useEffect(() => {
    if (consent !== "yes" || path.startsWith("/admin")) return;
    const queue: {
      event_type: string;
      page_path: string;
      metadata: Record<string, unknown>;
    }[] = [];
    const start = Date.now();
    let activity = Date.now();
    const add = (
      event_type: string,
      metadata: Record<string, unknown> = {},
    ) => {
      queue.push({ event_type, page_path: path, metadata });
      if (queue.length >= 15) flush();
    };
    const flush = () => {
      if (!queue.length) return;
      const events = queue.splice(0, 20);
      const body = JSON.stringify({
        events,
        referrer: document.referrer ? new URL(document.referrer).origin : "",
        utm: Object.fromEntries(
          ["source", "medium", "campaign"].map((k) => [
            k,
            new URLSearchParams(location.search).get("utm_" + k),
          ]),
        ),
      });
      if (
        !navigator.sendBeacon(
          "/api/track",
          new Blob([body], { type: "application/json" }),
        )
      )
        fetch("/api/track", {
          method: "POST",
          body,
          headers: { "Content-Type": "application/json" },
          keepalive: true,
        }).catch(() => {});
    };
    add("page_view");
    if (path === "/packages") add("package_view");
    const listener = (e: Event) => {
      const d = (e as CustomEvent).detail;
      add(d.event_type, d.metadata);
    };
    window.addEventListener("aa:track", listener);
    const click = (e: MouseEvent) => {
      activity = Date.now();
      const a = (e.target as Element).closest("a,button");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const type = href.startsWith("tel:")
        ? "click_call"
        : href.includes("wa.me")
          ? "click_whatsapp"
          : href.includes("maps.google")
            ? "click_directions"
            : href.includes("instagram.com")
              ? "click_instagram"
              : a.hasAttribute("data-cta")
                ? "cta_click"
                : null;
      if (type)
        add(type, {
          element_id: a.getAttribute("data-cta") || href.split("?")[0],
          label: (a.textContent || "").slice(0, 80),
        });
    };
    document.addEventListener("click", click);
    const seen = new Set<number>();
    const scroll = () => {
      activity = Date.now();
      const max = document.documentElement.scrollHeight - innerHeight;
      const depth = max <= 0 ? 100 : Math.round((scrollY / max) * 100);
      [25, 50, 75, 100].forEach((n) => {
        if (depth >= n && !seen.has(n)) {
          seen.add(n);
          add("scroll_depth", { depth: n });
        }
      });
    };
    window.addEventListener("scroll", scroll, { passive: true });
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const viewed = new Set<Element>();
    const visibleSince = new Map<Element, number>();
    const endSection = (el: Element) => {
      const since = visibleSince.get(el);
      if (since !== undefined && viewed.has(el))
        add("section_exit", {
          section_id: el.id,
          dwell_seconds: Math.round((Date.now() - since) / 1000),
        });
      visibleSince.delete(el);
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.intersectionRatio >= 0.5) {
            if (!visibleSince.has(e.target))
              visibleSince.set(e.target, Date.now());
            if (!viewed.has(e.target) && !timers.has(e.target))
              timers.set(
                e.target,
                setTimeout(() => {
                  viewed.add(e.target);
                  add("section_view", { section_id: e.target.id });
                  timers.delete(e.target);
                }, 1000),
              );
          } else {
            clearTimeout(timers.get(e.target));
            timers.delete(e.target);
            endSection(e.target);
          }
        }),
      { threshold: 0.5 },
    );
    document
      .querySelectorAll("main section[id],footer[id]")
      .forEach((el) => observer.observe(el));
    const timer = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - activity < 30 * 60 * 1000
      )
        add("heartbeat");
      flush();
    }, 15000);
    const hide = () => {
      if (document.visibilityState === "hidden") {
        visibleSince.forEach((_, el) => endSection(el));
        add("page_exit", {
          time_on_page: Math.round((Date.now() - start) / 1000),
        });
        flush();
      }
    };
    document.addEventListener("visibilitychange", hide);
    flush();
    return () => {
      visibleSince.forEach((_, el) => endSection(el));
      add("page_exit", {
        time_on_page: Math.round((Date.now() - start) / 1000),
      });
      flush();
      clearInterval(timer);
      timers.forEach(clearTimeout);
      observer.disconnect();
      window.removeEventListener("aa:track", listener);
      document.removeEventListener("click", click);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("scroll", scroll);
    };
  }, [consent, path]);
  function choose(value: string) {
    localStorage.setItem("aa-consent", value);
    document.cookie = `aa_consent=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    if (value === "no")
      fetch("/api/track", { method: "DELETE" }).catch(() => {});
    setConsent(value);
  }
  if (path.startsWith("/admin") || consent === "loading") return null;
  if (consent !== null)
    return path === "/privacy" ? (
      <div className="wrap pb-10">
        <button
          className="button"
          onClick={() => choose(consent === "yes" ? "no" : "yes")}
        >
          {consent === "yes" ? "Turn off analytics" : "Allow analytics"}
        </button>
      </div>
    ) : null;
  return (
    <aside className="cookie-banner" aria-label="Analytics preference">
      <p>
        A little help making your next visit better. May we use anonymous
        website analytics? Your choice won’t affect bookings.{" "}
        <a href="/privacy" className="underline">
          Privacy
        </a>
      </p>
      <div>
        <button className="button" onClick={() => choose("yes")}>
          Allow analytics
        </button>
        <button className="button" onClick={() => choose("no")}>
          No thanks
        </button>
      </div>
    </aside>
  );
}
