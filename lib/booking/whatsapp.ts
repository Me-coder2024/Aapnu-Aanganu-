export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "918238070191";

export type WhatsAppBookingSummary = {
  reference: string;
  name: string;
  phone: string;
  date: string;
  slot: string;
  guests: number;
  occasion: string;
  seating: string;
  notes?: string;
};

/** Builds the pre-filled message text. Pure function, easy to unit-test. */
export function buildBookingMessage(b: WhatsAppBookingSummary): string {
  return [
    "Hello Aapnu Aanganu 🙏",
    "I'd like to book for a group.",
    `Ref: ${b.reference}`,
    `Name: ${b.name}`,
    `Phone: ${b.phone}`,
    `Date: ${b.date}`,
    `Time: ${{ lunch: "Lunch (12–3)", evening: "Evening (4–7)", dinner: "Dinner (7–10)" }[b.slot] || b.slot}`,
    `Guests: ${b.guests}`,
    `Occasion: ${b.occasion}`,
    `Seating: ${b.seating}`,
    `Notes: ${b.notes?.trim() || "-"}`,
  ].join("\n");
}

export function buildWhatsAppUrl(
  message: string,
  number: string = WHATSAPP_NUMBER,
): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
