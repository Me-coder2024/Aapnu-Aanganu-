"use client";
import styles from "./Gallery.module.css";
import Image from "next/image";
import { type CSSProperties, useState, useRef, useEffect } from "react";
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
        {["all", "food", "space", "farm", "events"]
          .filter((x) => x === "all" || images.some((i) => i.category === x))
          .map((x) => (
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
      <Reel
        key={filter}
        photos={images.filter((x) => filter === "all" || x.category === filter)}
        open={(photo, button) => {
          trigger.current = button;
          setActive(photo);
          track("gallery_open", { element_id: photo.id });
        }}
      />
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

const frame = (n: number) => String(n).padStart(2, "0");
function Reel({
  photos,
  open,
}: {
  photos: GalleryImage[];
  open: (photo: GalleryImage, button: HTMLButtonElement) => void;
}) {
  const n = photos.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sweep, setSweep] = useState(false);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const current = n ? index % n : 0;
  useEffect(() => {
    if (n < 2 || paused) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let exit: number, advance: number;
    function schedule() {
      clearTimeout(exit);
      clearTimeout(advance);
      setSweep(false);
      if (motion.matches || document.hidden) return;
      exit = window.setTimeout(() => setSweep(true), 3700);
      advance = window.setTimeout(() => {
        setSweep(false);
        setIndex((i) => (i + 1) % n);
      }, 4440);
    }
    schedule();
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(exit);
      clearTimeout(advance);
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [index, n, paused]);
  if (!n)
    return (
      <p className="empty-state">
        A little more of the courtyard is coming soon.
      </p>
    );
  function stop() {
    setPaused(true);
    setSweep(false);
  }
  function move(step: number) {
    stop();
    setIndex((current + step + n) % n);
    track("carousel_interaction", { element_id: "gallery" });
  }
  const slots = Math.min(n, 7);
  return (
    <section
      className={styles.reel}
      aria-label="Courtyard photographs"
      aria-roledescription="carousel"
      onFocus={stop}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className={styles.rail}>
        <span>Veniyapura · Gujarat</span>
        <span>
          Frame {frame(current + 1)} / {frame(n)}
        </span>
      </div>
      <div
        className={styles.stage}
        onPointerDown={(e) => {
          swiped.current = false;
          start.current = e.clientX;
          stop();
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          if (
            start.current !== null &&
            Math.abs(e.clientX - start.current) > 35
          ) {
            swiped.current = true;
            move(e.clientX < start.current ? 1 : -1);
          }
          start.current = null;
        }}
        onClickCapture={(e) => {
          if (swiped.current && e.detail) {
            e.stopPropagation();
            swiped.current = false;
          }
        }}
      >
        {Array.from({ length: slots }, (_, i) => {
          const slot = i - Math.floor(slots / 2),
            depth = Math.abs(slot);
          const photo = photos[(current + slot + n) % n];
          return (
            <button
              key={slot}
              type="button"
              className={styles.card}
              tabIndex={slot ? -1 : 0}
              style={
                {
                  "--offset": slot,
                  "--depth": depth,
                  "--lift": [17, 2, -18, -7, 8, 19, 27][slot + 3] + "%",
                  zIndex: 5 - depth,
                } as CSSProperties
              }
              aria-label={
                slot ? "Select " + photo.alt_en : "Open " + photo.alt_en
              }
              onClick={(e) => {
                stop();
                if (slot) move(slot);
                else open(photo, e.currentTarget);
              }}
            >
              <span
                key={photo.id}
                className={sweep ? styles.leave : styles.enter}
              >
                <Image
                  draggable={false}
                  src={photo.url}
                  fill
                  sizes="(max-width: 700px) 48vw, 380px"
                  alt={photo.alt_en}
                  loading="eager"
                />
              </span>
            </button>
          );
        })}
      </div>
      <div className={styles.caption} aria-live={paused ? "polite" : "off"}>
        {photos[current].alt_en}
      </div>
      {n > 1 && (
        <div className={styles.controls}>
          <button aria-label="Previous photo" onClick={() => move(-1)}>
            ←
          </button>
          <button
            className="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              setSweep(false);
              setPaused(!paused);
            }}
          >
            {paused ? "Play" : "Pause"}
          </button>
          <button aria-label="Next photo" onClick={() => move(1)}>
            →
          </button>
        </div>
      )}
    </section>
  );
}
