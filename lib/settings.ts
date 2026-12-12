export type SiteInfo = {
  phones: string[];
  address: string;
  whatsapp: string;
  instagram: string;
  mapUrl: string;
  mapEmbed: string;
};
export function siteInfo(settings: Record<string, unknown>): SiteInfo {
  const phones = Array.isArray(settings.phones)
    ? settings.phones.filter((v): v is string => typeof v === "string")
    : ["8238070191", "9979850989"];
  const address =
    (settings.address as { text?: string })?.text ||
    "Veniyapura, Near Padra, Vadodara, Gujarat, India";
  const instagram =
    (settings.social as { instagram?: string })?.instagram || "";
  const mapEmbed =
    (settings.map_embed as { url?: string })?.url ||
    "https://maps.google.com/maps?q=Veniyapura%20Padra%20Vadodara&output=embed";
  return {
    phones: phones.length ? phones : ["8238070191", "9979850989"],
    address,
    whatsapp:
      (settings.whatsapp as { number?: string })?.number || "918238070191",
    instagram,
    mapEmbed,
    mapUrl: `https://maps.google.com/?q=${encodeURIComponent(address)}`,
  };
}
export function phoneHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 10 ? "91" : ""}${digits}`;
}
