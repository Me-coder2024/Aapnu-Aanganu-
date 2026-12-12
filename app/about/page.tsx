import { Illustration } from "@/components/Illustration";
import { getPublicData } from "@/lib/content";
export const metadata = { title: "Our Story | Aapnu Aanganu" };
export default async function About() {
  const { blocks } = await getPublicData();
  const about = blocks.find((x) => x.slug === "about");
  return (
    <main id="main-content" className="wrap content-page">
      <div className="page-heading">
        <span className="eyebrow">OUR COURTYARD. YOUR HAPPY PLACE.</span>
        <h1>Rooted in Gujarat.</h1>
        <p lang="gu">ખેતરની તાજગી, ગામડાનો અસલી સ્વાદ!</p>
      </div>
      <section className="editorial narrow">
        <Illustration kind="cow" />
        <div>
          <h2>{about?.title_en || "A little village.\nA lot of heart."}</h2>
          <p>
            {about?.body_en ||
              "Aapnu Aanganu means our courtyard. Here in Veniyapura, near Padra, we bring people together around Gujarati food and the simple pleasure of an unhurried meal."}
          </p>
          {about?.body_gu && <p lang="gu">{about.body_gu}</p>}
          <p>
            Traditional thali. Fresh seasonal vegetables. Farm-fresh buttermilk.
            And a warm welcome for your whole group.
          </p>
          <a href="/group-booking" className="button">
            Come make a memory ↗
          </a>
        </div>
      </section>
    </main>
  );
}
