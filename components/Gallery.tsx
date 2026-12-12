"use client";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import type { GalleryImage } from "@/types/content";
import { track } from "@/lib/analytics/client";
export function Gallery({ images }: { images: GalleryImage[] }) {
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState<GalleryImage | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    close.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "Tab") {
        e.preventDefault();
        close.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", key);
      trigger.current?.focus();
    };
  }, [active]);
  return (
    <>
      <div className="filter-row">
        {["all", "food", "space", "farm", "events"].map((x) => (
          <button
            key={x}
            className="button"
            aria-pressed={x === filter}
            onClick={() => {
              setFilter(x);
              track("gallery_filter", { category: x });
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="gallery-grid">
        {images
          .filter((x) => filter === "all" || x.category === filter)
          .map((x) => (
            <button
              key={x.id}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                setActive(x);
                track("gallery_open", { element_id: x.id });
              }}
              aria-label={`Open ${x.alt_en}`}
            >
              <Image
                src={x.url}
                fill
                sizes="(max-width:700px) 45vw, 33vw"
                alt={x.alt_en}
              />
            </button>
          ))}
      </div>
      {images.filter((x) => filter === "all" || x.category === filter)
        .length === 0 && (
        <p className="empty-state">
          A little more of the courtyard is coming soon.
        </p>
      )}
      {active && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.alt_en}
        >
          <button
            ref={close}
            onClick={() => setActive(null)}
            aria-label="Close photo"
          >
            ×
          </button>
          <div className="lightbox-image">
            <Image src={active.url} fill sizes="90vw" alt={active.alt_en} />
          </div>
          <p>{active.alt_en}</p>
        </div>
      )}
    </>
  );
}
