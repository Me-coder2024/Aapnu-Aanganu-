import { Packages } from "@/components/Packages";
import { getPublicData } from "@/lib/content";
export const metadata = { title: "Day & Evening Packages | Aapnu Aanganu" };
export default async function PackagesPage() {
  const { gallery } = await getPublicData();
  return (
    <section className="wrap py-16 text-center">
      <h1>Our packages.</h1>
      <Packages gallery={gallery} />
    </section>
  );
}
