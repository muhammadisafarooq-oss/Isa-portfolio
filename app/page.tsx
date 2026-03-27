import { createClient } from "@/lib/supabase/server";
import { HeroClient } from "@/components/HeroClient";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2400&q=100&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=2400&q=100&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1486718448742-163732cd1544?w=2400&q=100&auto=format&fit=crop",
];

export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  // Fetch cover images from published series for the hero crossfade
  const { data: series } = await supabase
    .from("series")
    .select("id, title, slug, cover_image_id, photos!series_cover_image_id_fkey(storage_path)")
    .eq("published", true)
    .order("display_order")
    .limit(4);

  const heroImages: string[] = [];

  if (series && series.length > 0) {
    for (const s of series) {
      const photo = (s as any).photos;
      if (photo?.storage_path) {
        const path = photo.storage_path;
        heroImages.push(
          path.startsWith("http")
            ? `${path}?w=2400&q=100&auto=format&fit=crop`
            : `${supabaseUrl}/storage/v1/object/public/photos/${path}`
        );
      }
    }
  }

  const images = heroImages.length > 0 ? heroImages : FALLBACK_IMAGES;

  return <HeroClient images={images} />;
}
