import { test } from "node:test";
import assert from "node:assert/strict";
import { bookingSchema } from "../lib/booking/schema";
import { buildBookingMessage, buildWhatsAppUrl } from "../lib/booking/whatsapp";
const valid = {
  name: "Test Guest",
  phone: "+91 98765 43210",
  email: "",
  eventDate: "2099-01-20",
  timeSlot: "lunch",
  guests: "10",
  occasion: "family",
  seating: "open-air",
  website: "",
};
test("normalises an Indian phone and accepts the minimum group size", () => {
  const result = bookingSchema.parse(valid);
  assert.equal(result.phone, "+919876543210");
  assert.equal(result.guests, 10);
  assert.equal(result.email, undefined);
});
test("rejects past and impossible dates", () => {
  for (const eventDate of ["2020-01-01", "2099-02-30", "2099-13-01"])
    assert.equal(
      bookingSchema.safeParse({ ...valid, eventDate }).success,
      false,
    );
});
test("rejects bots, invalid phone numbers and out-of-range guest counts", () => {
  for (const patch of [
    { website: "spam" },
    { phone: "123" },
    { timeSlot: "dinner" },
    { guests: "9" },
    { guests: "151" },
    { guests: "10.5" },
  ])
    assert.equal(
      bookingSchema.safeParse({ ...valid, ...patch }).success,
      false,
    );
});
test("WhatsApp message retains Unicode and safely encodes special characters", () => {
  const message = buildBookingMessage({
    reference: "AA-2099-ABCDE12345",
    name: "અતિથિ & family",
    phone: "9876543210",
    date: "2099-01-20",
    slot: "lunch",
    guests: 10,
    occasion: "family",
    seating: "open-air",
    notes: "No chilli & Jain food?",
  });
  const url = new URL(buildWhatsAppUrl(message));
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.searchParams.get("text"), message);
  assert.match(message, /Day Package · 11:00 AM – 3:00 PM/);
  assert.match(message, /AA-2099-ABCDE12345/);
});
