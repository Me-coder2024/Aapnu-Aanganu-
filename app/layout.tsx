import type { Metadata } from "next";
import "./globals.css";
import { fontDisplay, fontBody, fontUi, fontGujarati } from "@/lib/fonts";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getPublicData } from "@/lib/content";
import { siteInfo } from "@/lib/settings";
import { ScrollMotion } from "@/components/ScrollMotion";
import { Analytics } from "@/components/Analytics";
const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const defaultMetadata: Metadata = {
  metadataBase: new URL(url),
  title: "Aapnu Aanganu | Gujarati Thali & Farm Dining near Padra",
  description:
    "ખેતરની તાજગી, ગામડાનો અસલી સ્વાદ! Farm-fresh Gujarati thali, open-air dining and group outings in Veniyapura near Padra, Vadodara.",
  openGraph: {
    title: "Aapnu Aanganu — Our courtyard. Your happy place.",
    description:
      "Dine · Relax · Reconnect with Nature. Gujarati thali near Padra, Vadodara.",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/images/brand-poster.png", width: 1200, height: 1312 }],
  },
  robots: { index: true, follow: true },
};
export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicData();
  const seo = settings.seo as
    | { title?: string; description?: string }
    | undefined;
  return {
    ...defaultMetadata,
    title: seo?.title || defaultMetadata.title,
    description: seo?.description || defaultMetadata.description,
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await getPublicData();
  const info = siteInfo(settings);
  return (
    <html
      lang="en"
      className={`${fontDisplay.variable} ${fontBody.variable} ${fontUi.variable} ${fontGujarati.variable}`}
    >
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader info={info} />
        {children}
        <SiteFooter info={info} />
        <Analytics />
        <ScrollMotion />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Restaurant",
              name: "Aapnu Aanganu",
              url,
              telephone: "+918238070191",
              servesCuisine: "Gujarati",
              image: `${url}/images/brand-poster.png`,
              address: {
                "@type": "PostalAddress",
                streetAddress: "Veniyapura, Near Padra",
                addressLocality: "Vadodara",
                addressRegion: "Gujarat",
                addressCountry: "IN",
              },
              acceptsReservations: true,
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
