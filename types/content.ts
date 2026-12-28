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
export type ContentBlock = {
  slug: string;
  title_en: string;
  title_gu: string;
  body_en: string;
  body_gu: string;
};
export type PublicData = {
  gallery: GalleryImage[];
  blocks: ContentBlock[];
  settings: Record<string, unknown>;
  testimonials: { id: string; name: string; text: string; rating: number }[];
};
