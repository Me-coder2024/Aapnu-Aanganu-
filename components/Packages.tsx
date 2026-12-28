import Image from "next/image";
import Link from "next/link";
import { TIME_SLOTS, packageLabel } from "@/lib/booking/packages";
import { gardenPhoto } from "@/lib/media";
import type { GalleryImage } from "@/types/content";
import styles from "./Packages.module.css";

export function Packages({ gallery }: { gallery: GalleryImage[] }) {
  const photos = gallery.filter(
    (x) => x.category === "space" && (x.width ?? 0) > (x.height ?? 0),
  );
  return (
    <div className={styles.cards}>
      {TIME_SLOTS.map((slot, i) => {
        const [name, hours] = packageLabel(slot).split(" · ");
        const key = slot === "lunch" ? "day" : "evening";
        const photo = photos[i];
        return (
          <article key={slot}>
            <Image
              src={photo?.url || gardenPhoto}
              alt={photo?.alt_en || ""}
              width={960}
              height={540}
              sizes="(max-width: 720px) 96vw, 45vw"
            />
            <h3>{name}</h3>
            <p>{hours}</p>
            <Link
              className="text-link"
              href={`/group-booking?package=${key}`}
              data-cta={`book-${key}`}
            >
              Book {name} ↗
            </Link>
          </article>
        );
      })}
    </div>
  );
}
