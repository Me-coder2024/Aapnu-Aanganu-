import Image from "next/image";
import { getPublicData } from "@/lib/content";
import { cloudImage, samplePhotos } from "@/lib/media";
export const metadata = { title: "Our Menu | Aapnu Aanganu" };
export default async function Menu() {
  const { menu, categories } = await getPublicData();
  return (
    <main id="main-content" className="wrap content-page">
      <div className="page-heading">
        <span className="eyebrow">FRESH FROM OUR KITCHEN</span>
        <h1>
          A little of everything.
          <br />A whole lot of home.
        </h1>
        <p>
          Seasonal vegetables, Gujarati favourites, and something refreshing.
          Ask us about today’s thali and availability.
        </p>
        <a href="/group-booking" className="button" data-cta="menu-booking">
          Bring a group ↗
        </a>
      </div>
      {categories.map((c) => (
        <section key={c.id} className="mb-14">
          <h2 className="mb-8">
            {c.name_en}{" "}
            <span lang="gu" className="text-xl">
              {c.name_gu}
            </span>
          </h2>
          <div className="menu-grid">
            {menu
              .filter((x) => x.category_id === c.id)
              .map((x, i) => (
                <article key={x.id} className="menu-card">
                  <div className="photo">
                    <Image
                      src={
                        x.image_public_id
                          ? cloudImage(x.image_public_id, 600)
                          : samplePhotos[i % samplePhotos.length]
                      }
                      alt={x.name_en}
                      fill
                      sizes="(max-width:700px) 45vw, 33vw"
                    />
                  </div>
                  <span className="eyebrow">
                    {x.is_veg ? "◉ VEGETARIAN" : "ASK ABOUT INGREDIENTS"}
                  </span>
                  <h3>{x.name_en}</h3>
                  <p lang="gu">{x.name_gu}</p>
                  <p>{x.description_en}</p>
                  <strong>
                    {x.price === null ? "Ask for today’s price" : `₹${x.price}`}
                  </strong>
                </article>
              ))}
          </div>
        </section>
      ))}
      {!menu.length && (
        <p className="empty-state">
          Our seasonal menu is being updated. Call{" "}
          <a href="tel:+918238070191">8238070191</a> for today’s thali.
        </p>
      )}
    </main>
  );
}
