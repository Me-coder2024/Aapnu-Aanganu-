import "server-only";
import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { PublicData } from "@/types/content";
export const getPublicData = unstable_cache(
  async (): Promise<PublicData> => {
    const empty: PublicData = {
      gallery: [],
      menu: [],
      categories: [],
      blocks: [],
      settings: {},
      testimonials: [],
    };
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return empty;
    const db = createClient(url, key, { auth: { persistSession: false } });
    const results = await Promise.all([
      db
        .from("gallery_images")
        .select("*")
        .eq("is_published", true)
        .order("sort_order"),
      db
        .from("menu_items")
        .select("*")
        .eq("is_available", true)
        .order("sort_order"),
      db.from("menu_categories").select("*").order("sort_order"),
      db.from("content_blocks").select("*"),
      db.from("site_settings").select("key,value"),
      db
        .from("testimonials")
        .select("id,name,text,rating")
        .eq("is_published", true),
    ]);
    for (const result of results)
      if (result.error)
        console.error("Public content unavailable:", result.error.code);
    return {
      gallery: results[0].data || [],
      menu: results[1].data || [],
      categories: results[2].data || [],
      blocks: results[3].data || [],
      settings: Object.fromEntries(
        (results[4].data || []).map((r) => [r.key, r.value]),
      ),
      testimonials: results[5].data || [],
    };
  },
  ["public-content"],
  { tags: ["content"], revalidate: 300 },
);
