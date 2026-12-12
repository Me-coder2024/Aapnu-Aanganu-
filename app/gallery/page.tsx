import { getPublicData } from "@/lib/content";
import { Gallery } from "@/components/Gallery";
export const metadata = { title: "Gallery | Aapnu Aanganu" };
export default async function GalleryPage() {
  const { gallery } = await getPublicData();
  return (
    <main id="main-content" className="wrap content-page">
      <div className="page-heading">
        <span className="eyebrow">A GLIMPSE OF THE GOOD LIFE</span>
        <h1>Around our courtyard.</h1>
        <p>Our food, our farm, and the moments in between.</p>
      </div>
      <Gallery images={gallery} />
    </main>
  );
}
