import { siteInfo, phoneHref } from "@/lib/settings";
import { ContactForm } from "@/components/ContactForm";
import { getPublicData } from "@/lib/content";
export const metadata = { title: "Visit & Contact | Aapnu Aanganu" };
export default async function Contact() {
  const { settings } = await getPublicData();
  const info = siteInfo(settings);
  const timings = settings.timings as { text?: string } | undefined;
  const address = settings.address as { text?: string } | undefined;
  return (
    <main id="main-content" className="wrap content-page">
      <div className="page-heading">
        <span className="eyebrow">WE’LL KEEP A PLACE FOR YOU</span>
        <h1>Find your way here.</h1>
        <p>Just outside the hurry. Close to Padra, Vadodara.</p>
      </div>
      <div className="contact-grid">
        <div>
          <h2 className="text-4xl">Come on over.</h2>
          <p>
            {address?.text ||
              "Veniyapura, Near Padra, Vadodara, Gujarat, India"}
          </p>
          <p>
            {info.phones.map((p) => (
              <a className="block" href={phoneHref(p)} key={p}>
                +91 {p}
              </a>
            ))}
          </p>
          <p>
            {timings?.text ||
              "Please call to confirm today’s opening hours and table availability."}
          </p>
          <a
            className="button"
            href={info.mapUrl}
            target="_blank"
            rel="noreferrer"
          >
            Get directions ↗
          </a>
          <iframe
            title="Veniyapura near Padra map"
            src={info.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <ContactForm />
      </div>
    </main>
  );
}
