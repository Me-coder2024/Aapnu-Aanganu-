import { getPublicData } from "@/lib/content";
import { samplePhotos, gardenPhoto } from "@/lib/media";
import { Gallery } from "@/components/Gallery";
export const metadata = { title: "Gallery | Aapnu Aanganu" };
export default async function GalleryPage() {
  const { gallery } = await getPublicData();
  // Preview the interaction locally before the first admin upload.
  const preview = process.env.NODE_ENV === "development" && !gallery.length;
  const photos = preview
    ? [...samplePhotos, gardenPhoto].map((url, i) => ({
        url,
        id: "preview-" + i,
        category: i === 6 ? "space" : "food",
        alt_en: [
          "Gujarati thali",
          "From the kitchen",
          "Tea-time favourites",
          "Seasonal specials",
          "A meal to share",
          "Fresh from the farm",
          "The dining room",
        ][i],
        cloudinary_public_id: "",
        sort_order: i,
        is_published: false,
        is_featured: false,
      }))
    : gallery;
  return (
    <main id="main-content" className="wrap content-page">
      <div className="page-heading">
        <span className="eyebrow">
          {preview
            ? "GALLERY PREVIEW · SAMPLE PHOTOS"
            : "A GLIMPSE OF THE GOOD LIFE"}
        </span>
        <h1>Around our courtyard.</h1>
        <p>Our food, our farm, and the moments in between.</p>
      </div>
      <Gallery images={photos} />
    </main>
  );
}
