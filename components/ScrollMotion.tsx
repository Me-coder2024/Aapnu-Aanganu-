"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { animate } from "framer-motion";
export function ScrollMotion() {
  const path = usePathname();
  useEffect(() => {
    if (
      path.startsWith("/admin") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(
              entry.target as HTMLElement,
              {
                transform: ["translateY(16px)", "translateY(0px)"],
                opacity: [0.65, 1],
              },
              { duration: 0.5, ease: "easeOut" },
            );
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    document
      .querySelectorAll(
        ".editorial-copy,.section-intro,.center-intro,.slow-copy,.about-copy",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [path]);
  return null;
}
