import { z } from "zod";
const text = z.string().trim().max(5000);
const name = z.string().trim().min(1).max(500);
const bool = z.boolean();
const sort = z.coerce.number().int().min(0).max(10000);
const uuid = z.uuid().nullable().optional();
export const schemas = {
  bookings: z.object({
    status: z.enum(["new", "contacted", "confirmed", "cancelled", "completed"]),
    admin_notes: text.nullable().optional(),
  }),
  enquiries: z.object({ status: z.enum(["new", "contacted", "closed"]) }),
  gallery_images: z.object({
    cloudinary_public_id: z.string().regex(/^aapnu\/[\w\-/]+$/),
    url: z.url().refine((v) => new URL(v).hostname === "res.cloudinary.com"),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    alt_en: name,
    alt_gu: text.optional(),
    category: z.enum(["food", "space", "farm", "events", "hero"]),
    sort_order: sort,
    is_published: bool,
    is_featured: bool,
  }),
  menu_categories: z.object({ name_en: name, name_gu: text, sort_order: sort }),
  menu_items: z.object({
    category_id: uuid,
    name_en: name,
    name_gu: text,
    description_en: text,
    description_gu: text.optional(),
    price: z.coerce.number().min(0).max(100000).nullable(),
    image_public_id: z
      .string()
      .regex(/^aapnu\/[\w\-/]+$/)
      .nullable()
      .optional(),
    is_veg: bool,
    is_featured: bool,
    is_available: bool,
    sort_order: sort,
  }),
  content_blocks: z.object({
    slug: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .max(80),
    title_en: text,
    title_gu: text,
    body_en: text,
    body_gu: text,
  }),
  site_settings: z.object({
    key: z.enum([
      "phones",
      "address",
      "timings",
      "social",
      "whatsapp",
      "map_embed",
      "hero",
      "seo",
      "booking",
    ]),
    value: z.unknown(),
  }),
  testimonials: z.object({
    name,
    text,
    rating: z.coerce.number().int().min(1).max(5),
    is_published: bool,
  }),
};
export type AdminTable = keyof typeof schemas;
export function validateSetting(key: string, value: unknown) {
  const shape: Record<string, z.ZodType> = {
    booking: z
      .object({
        min_guests: z.number().int().min(10),
        max_guests: z.number().int().min(10).max(10000),
        blocked_dates: z.array(z.iso.date()),
      })
      .refine((v) => v.max_guests >= v.min_guests),
    whatsapp: z.object({ number: z.string().regex(/^91[6-9]\d{9}$/) }),
    phones: z.array(z.string().regex(/^[+\d\s-]{10,20}$/)),
    address: z.object({ text: name }),
    timings: z.object({ text: name }),
    social: z.object({
      instagram: z
        .url()
        .refine(
          (v) =>
            new URL(v).hostname === "www.instagram.com" ||
            new URL(v).hostname === "instagram.com",
        )
        .optional(),
    }),
    map_embed: z.object({
      url: z
        .url()
        .refine((v) =>
          ["www.google.com", "maps.google.com"].includes(new URL(v).hostname),
        ),
    }),
    hero: z.object({
      title_en: text,
      title_gu: text,
      body_en: text,
      body_gu: text,
    }),
    seo: z.object({ title: name, description: text }),
  };
  return shape[key].parse(value);
}
