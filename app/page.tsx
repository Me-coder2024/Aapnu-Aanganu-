import { TIME_SLOTS, packageLabel } from "@/lib/booking/packages";
import Image from "next/image";
import Link from "next/link";
import { Brand, Illustration } from "@/components/Illustration";
import { Highlights, Spaces } from "@/components/HomeInteractive";
import { getPublicData } from "@/lib/content";
import { cloudImage, samplePhotos, gardenPhoto } from "@/lib/media";
export default async function Home() {
  const data = await getPublicData();
  const food = data.gallery.filter((x) => x.category === "food");
  const farmImage =
    data.gallery.find((x) => x.category === "farm" && x.is_featured) ??
    data.gallery.find((x) => x.category === "farm");
  const hearth = food.find((x) => x.is_featured);
  const photo = (i: number) =>
    food[i]?.url || samplePhotos[i % samplePhotos.length];
  const block = (slug: string, title: string, body: string) =>
    data.blocks.find((x) => x.slug === slug) || {
      title_en: title,
      body_en: body,
    };
  const farm = block(
    "farm",
    "From the farm,\nto your plate.",
    "Good food begins long before it reaches the kitchen. With seasonal vegetables, honest ingredients, and recipes that feel like home. Here in Veniyapura, we bring a little of our village to every plate.",
  );
  const hero = block(
    "hero",
    "Farm-fresh. Village-true.",
    "Dine · Relax · Reconnect with Nature",
  );
  const foodCopy = block(
    "food",
    "Our food.",
    "A thali full of tradition. Fresh shaak, soft rotlis, comforting dal, and a generous helping of Gujarati hospitality.",
  );
  const spaceCopy = block(
    "spaces",
    "Room to reconnect.",
    "Long conversations. Unhurried meals. A place to bring everyone together, from family Sundays to your next big celebration.",
  );
  const bookingCopy = block(
    "booking-cta",
    "Bring your people.",
    "A family day out, a team lunch, a celebration. Let’s make a little room for you.",
  );
  const about = block(
    "about",
    "A little village.\nA lot of heart.",
    "Aapnu Aanganu means “our courtyard.” A place where the table is always a little bigger, the buttermilk is always a little cooler, and there’s always room for one more.",
  );
  const slow = block(
    "low-slow",
    "Good things\ntake their time.",
    "Rotlis off the flame. Shaak simmering slowly. The familiar fragrance of a Gujarati kitchen. We keep things simple, seasonal, and full of the kind of care you can taste.",
  );
  const featured = data.menu.filter((x) => x.is_featured);
  const spaces = data.gallery.filter((x) => x.category === "space");
  const landscapes = spaces.filter(
    (x) => x.width && x.height && x.width >= 1.25 * x.height,
  );
  const spaceImages = landscapes.length ? landscapes : spaces;
  return (
    <main id="main-content">
      <section id="hero" className="hero">
        <div className="hero-pattern left">
          {[
            "wheat",
            "flower",
            "leaf",
            "matka",
            "wheat",
            "leaf",
            "flower",
            "wheat",
          ].map((k, i) => (
            <Illustration key={i} kind={k} />
          ))}
        </div>
        <div className="hero-emblem">
          <svg className="circle-copy" viewBox="0 0 600 600" aria-hidden="true">
            <defs>
              <path id="topArc" d="M75 300a225 225 0 0 1 450 0" />
              <path id="bottomArc" d="M45 305a255 255 0 0 0 510 0" />
            </defs>
            <text>
              <textPath href="#topArc" startOffset="50%" textAnchor="middle">
                ROOTED IN GUJARAT
              </textPath>
            </text>
            <text className="lower">
              <textPath href="#bottomArc" startOffset="50%" textAnchor="middle">
                SERVED WITH LOVE
              </textPath>
            </text>
          </svg>
          <Illustration kind="cloud" className="hero-cloud cloud-one" />
          <Illustration kind="cloud" className="hero-cloud cloud-two" />
          <div className="emblem-middle">
            <Illustration kind="thali" className="hero-thali" />
            <h1>
              <Brand />
            </h1>
            <p lang="gu">
              {data.blocks.find((x) => x.slug === "hero")?.title_gu ||
                "ખેતરની તાજગી, ગામડાનો અસલી સ્વાદ!"}
            </p>
            <span className="hero-subline">{hero.title_en}</span>
          </div>
          <span className="emblem-side side-left">
            FRESH
            <br />
            FROM
            <br />
            THE FARM
          </span>
          <span className="emblem-side side-right">
            CLOSE
            <br />
            TO
            <br />
            THE HEART
          </span>
        </div>
        <div className="hero-pattern right">
          {[
            "flower",
            "wheat",
            "matka",
            "leaf",
            "leaf",
            "wheat",
            "wheat",
            "flower",
          ].map((k, i) => (
            <Illustration key={i} kind={k} />
          ))}
        </div>
        <div className="hero-bottom">
          <span>GOOD FOOD. OPEN SKIES. YOUR PEOPLE.</span>
          <a href="#farm" aria-label="Explore our courtyard">
            <svg
              aria-hidden="true"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 4v16m-6-6 6 6 6-6" />
            </svg>
          </a>
        </div>
      </section>
      <section id="farm" className="editorial wrap narrow">
        <div className="farm-photo photo">
          <Image
            src={farmImage?.url || gardenPhoto}
            alt={farmImage?.alt_en || "Outdoor dining"}
            fill
            priority
            sizes="(max-width:768px) 90vw, 550px"
          />
        </div>
        <div className="editorial-copy">
          <span className="eyebrow">A TASTE OF WHERE WE COME FROM</span>
          <h2>{farm.title_en}</h2>
          <p>{farm.body_en}</p>
          <Link className="text-link" href="/about">
            Meet our courtyard ↗
          </Link>
        </div>
      </section>
      <section id="about" className="about-section wrap narrow">
        <div className="cow-scene">
          <Illustration kind="cloud" className="cow-cloud" />
          <Illustration kind="cow" className="cow" />
          <div className="cow-caption">
            <span className="hand-note">A slower kind of happy.</span>
            <Illustration kind="flower" className="cow-flower" />
          </div>
        </div>
        <div className="about-copy">
          <span className="eyebrow">WELCOME TO AAPNU AANGANU</span>
          <h2>{about.title_en}</h2>
          <p>{about.body_en}</p>
          <p>
            Bring your family. Gather your friends. Leave the city’s hurry
            behind. Settle into a meal, share a story, and stay a little longer.
          </p>
          <div className="callout">
            <span>
              COME AS YOU ARE.
              <br />
              SIT UNDER
              <br />
              THE TREE.
            </span>
            <Illustration kind="matka" />
            <Illustration kind="leaf" />
          </div>
        </div>
      </section>
      <section id="food" className="food-section wrap">
        <div className="section-intro">
          <span className="eyebrow">SEASONAL. SIMPLE. SO SATISFYING.</span>
          <h2>{foodCopy.title_en}</h2>
          <p>{foodCopy.body_en}</p>
          <Link className="text-link" href="/menu">
            View full menu ↗
          </Link>
        </div>
        <div className="food-collage">
          {Array.from({ length: 6 }, (_, i) => (
            <Link href="/menu" className={`food-tile tile-${i}`} key={i}>
              <Image
                src={photo(i)}
                style={{
                  objectPosition:
                    food[i] && food[i] === hearth ? "50% 84%" : "center",
                }}
                alt={
                  food[i]?.alt_en ||
                  [
                    "Traditional thali",
                    "Seasonal vegetarian curry",
                    "Crisp Indian snacks",
                    "Slow-cooked vegetables",
                    "Freshly prepared meal",
                    "Comforting Gujarati food",
                  ][i]
                }
                fill
                sizes="(max-width:600px) 45vw, 33vw"
              />
              <span>
                {food[i]?.alt_en ||
                  [
                    "THE WHOLE THALI",
                    "SEASONAL GOODNESS",
                    "LITTLE BITES",
                    "COOKED WITH CARE",
                    "FRESH EVERY DAY",
                    "A TASTE OF HOME",
                  ][i]}{" "}
                ↗
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section id="low-slow" className="slow-section">
        <div className="slow-copy">
          <span className="eyebrow">SLOW-COOKED. VILLAGE STYLE.</span>
          <h2>{slow.title_en}</h2>
          <p>{slow.body_en}</p>
          <Link href="/menu" className="text-link">
            Something for everyone ↗
          </Link>
        </div>
        <div className="slow-photo photo">
          <Image
            src={hearth?.url || photo(3)}
            style={{ objectPosition: "50% 84%" }}
            alt={
              hearth?.alt_en ||
              food[3]?.alt_en ||
              "A rich, slowly simmered vegetarian curry"
            }
            fill
            sizes="(max-width:768px) 100vw, 60vw"
          />
          <Illustration kind="cloud" className="steam" />
          <div className="peach-sticker">
            <h3>
              Our chulha
              <br />
              never rests.
            </h3>
            <p>
              A little patience.
              <br />A lot of flavour.
            </p>
            <Illustration kind="matka" />
          </div>
        </div>
      </section>
      <section id="highlights" className="highlights-section">
        <div className="center-intro">
          <span className="eyebrow">YOUR NEXT FAVOURITE</span>
          <h2>What not to miss.</h2>
          <p>
            Come hungry. Here are a few
            <br />
            reasons to stay a little longer.
          </p>
          <Link href="/menu" className="text-link">
            Explore the menu ↗
          </Link>
        </div>
        <Highlights
          items={
            featured.length
              ? featured.map((x, i) => ({
                  id: x.id,
                  name: x.name_en,
                  image: x.image_public_id
                    ? cloudImage(x.image_public_id, 700)
                    : samplePhotos[i % samplePhotos.length],
                }))
              : [
                  "Gujarati Traditional Thali",
                  "Seasonal Shaak",
                  "Farm-Fresh Buttermilk",
                  "Warm Rotli & Dal",
                  "Local Refreshments",
                ].map((name, i) => ({
                  id: String(i),
                  name,
                  image: samplePhotos[i % samplePhotos.length],
                }))
          }
        />
      </section>
      <section id="spaces" className="spaces-section wrap">
        <div className="section-intro">
          <span className="eyebrow">LESS HURRY. MORE HAPPY.</span>
          <h2>{spaceCopy.title_en}</h2>
          <p>{spaceCopy.body_en}</p>
          <Link href="/gallery" className="text-link">
            Take a look around ↗
          </Link>
        </div>
        <Spaces
          items={
            spaceImages.length
              ? spaceImages.map((x) => ({
                  name: x.alt_en || "Our courtyard",
                  image: x.url,
                }))
              : [{ name: "Your next gathering", image: gardenPhoto }]
          }
        />
      </section>
      <section id="booking-cta" className="booking-band">
        <Illustration kind="cloud" className="band-cloud first" />
        <div className="wrap">
          <div>
            <span className="eyebrow">THE MORE, THE MERRIER</span>
            <h2>{bookingCopy.title_en}</h2>
            <p>{bookingCopy.body_en}</p>
            <div className="mt-4 font-bold">
              {TIME_SLOTS.map((slot) => (
                <div key={slot}>{packageLabel(slot)}</div>
              ))}
            </div>
          </div>
          <form action="/group-booking" className="mini-form">
            <label>
              Your name
              <input
                name="name"
                placeholder="Full name"
                autoComplete="name"
                required
              />
            </label>
            <label>
              Phone number
              <input
                name="phone"
                placeholder="+91"
                type="tel"
                autoComplete="tel"
                required
              />
            </label>
            <label>
              A day to remember
              <input name="date" type="date" required />
            </label>
            <button className="button" data-cta="home-mini-booking">
              Book now ↗
            </button>
          </form>
        </div>
        <Illustration kind="cloud" className="band-cloud last" />
      </section>
    </main>
  );
}
