"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Illustration } from "./Illustration";
import { track } from "@/lib/analytics/client";
export function Highlights({
  items,
}: {
  items: { id: string; name: string; image: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="carousel-controls">
        <button
          aria-label="Previous dishes"
          onClick={() => {
            ref.current?.scrollBy({ left: -320, behavior: "smooth" });
            track("carousel_interaction", {
              element_id: "highlights",
              direction: "previous",
            });
          }}
        >
          ←
        </button>
        <button
          aria-label="Next dishes"
          onClick={() => {
            ref.current?.scrollBy({ left: 320, behavior: "smooth" });
            track("carousel_interaction", {
              element_id: "highlights",
              direction: "next",
            });
          }}
        >
          →
        </button>
      </div>
      <div
        ref={ref}
        className="dish-track"
        tabIndex={0}
        aria-label="Featured dishes, scroll for more"
      >
        {items.map((item) => (
          <a
            href="/menu"
            key={item.id}
            className="dish-card"
            onClick={() => track("menu_item_view", { element_id: item.id })}
          >
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(max-width: 600px) 70vw, 25vw"
            />
            <span>
              {item.name}
              <b>↗</b>
            </span>
          </a>
        ))}
      </div>
    </>
  );
}
export function Spaces({
  items,
}: {
  items: { name: string; image: string }[];
}) {
  const [index, setIndex] = useState(0);
  const item = items[index % items.length];
  return (
    <div className="space-photo">
      <Image
        src={item.image}
        alt={item.name}
        fill
        sizes="(max-width: 800px) 100vw, 1100px"
      />
      <Illustration kind="cloud" className="space-cloud" />
      <div className="space-label">
        <span className="eyebrow">ROOM TO RECONNECT</span>
        <h3>{item.name}</h3>
        <a className="text-link" href="/group-booking">
          Plan your visit ↗
        </a>
      </div>
      {items.length > 1 && (
        <div className="space-controls">
          <button
            aria-label="Previous space"
            onClick={() => {
              setIndex((index + items.length - 1) % items.length);
              track("carousel_interaction", { element_id: "spaces" });
            }}
          >
            ←
          </button>
          <span>
            {index + 1} / {items.length}
          </span>
          <button
            aria-label="Next space"
            onClick={() => {
              setIndex((index + 1) % items.length);
              track("carousel_interaction", { element_id: "spaces" });
            }}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
