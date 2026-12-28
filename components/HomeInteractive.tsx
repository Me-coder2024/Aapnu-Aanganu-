"use client";
import Image from "next/image";
import { useState } from "react";
import { Illustration } from "./Illustration";
import { track } from "@/lib/analytics/client";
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
