export type GalleryImage = {
  id: string;
  url: string;
  cloudinary_public_id: string;
  alt_en: string;
  alt_gu?: string;
  category: string;
  width?: number;
  height?: number;
  sort_order: number;
  is_published: boolean;
  is_featured: boolean;
};
export type MenuItem = {
  id: string;
  category_id: string;
  name_en: string;
  name_gu: string;
  description_en: string;
  description_gu?: string;
  price: number | null;
  image_public_id: string | null;
  is_veg: boolean;
  is_featured: boolean;
  is_available: boolean;
  sort_order: number;
};
export type ContentBlock = {
  slug: string;
  title_en: string;
  title_gu: string;
  body_en: string;
  body_gu: string;
};
export type PublicData = {
  gallery: GalleryImage[];
  menu: MenuItem[];
  categories: {
    id: string;
    name_en: string;
    name_gu: string;
    sort_order: number;
  }[];
  blocks: ContentBlock[];
  settings: Record<string, unknown>;
  testimonials: { id: string; name: string; text: string; rating: number }[];
};
