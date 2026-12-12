import { z } from "zod";

export const TIME_SLOTS = ["lunch", "evening", "dinner"] as const;
export const OCCASIONS = [
  "family",
  "corporate",
  "birthday",
  "friends",
  "other",
] as const;
export const SEATING = ["open-air", "indoor", "no-preference"] as const;

export const MIN_GUESTS = 10;
export const MAX_GUESTS = 150;

// Indian mobile: 10 digits starting 6-9, optional +91 / 0 prefix.
const phoneRegex = /^(?:\+?91)?[6-9]\d{9}$/;

export const makeBookingSchema = (
  minGuests = MIN_GUESTS,
  maxGuests = MAX_GUESTS,
) =>
  z.object({
    name: z.string().trim().min(2, "Please enter your full name").max(80),
    phone: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s-]/g, ""))
      .refine(
        (v) => phoneRegex.test(v),
        "Enter a valid 10-digit Indian mobile number",
      ),
    email: z
      .string()
      .trim()
      .email("Enter a valid email")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    eventDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date")
      .refine((d) => {
        const today = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());
        return (
          !Number.isNaN(Date.parse(d)) &&
          new Date(d).toISOString().slice(0, 10) === d &&
          d >= today
        );
      }, "Past dates cannot be booked"),
    timeSlot: z.enum(TIME_SLOTS, { message: "Pick a time slot" }),
    guests: z.coerce
      .number({ message: "Enter the number of guests" })
      .int()
      .min(minGuests, `Minimum ${minGuests} guests for a group booking`)
      .max(maxGuests, `For more than ${maxGuests} guests, please call us`),
    occasion: z.enum(OCCASIONS, { message: "Pick an occasion" }),
    seating: z.enum(SEATING, { message: "Pick a seating preference" }),
    menuPref: z.enum(["unlimited-thali", "custom"]).optional(),
    notes: z.string().trim().max(500).optional(),
    // Honeypot: must stay empty. Bots tend to fill it in.
    website: z.string().max(0, "Invalid submission").optional(),
  });

export const bookingSchema = makeBookingSchema();
export type BookingInput = z.infer<typeof bookingSchema>;
