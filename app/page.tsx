import { createClient } from "@/lib/supabase/server";
import { HomeClient } from "@/components/HomeClient";
import type { Series, Photo } from "@/lib/types";

export const revalidate = 60;

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2400&q=100&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=2400&q=100&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1486718448742-163732cd1544?w=2400&q=100&auto=format&fit=crop",
];

export default async function HomePage() {
  const supabase = createClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  // Fetch all published series
  const { data: seriesRaw } = await supabase
    .from("series")
    .select(`
      id, title, slug, description, cover_image_id,
      published, display_order, created_at, updated_at,
      cover:photos!series_cover_image_id_fkey (
        id, series_id, storage_path, original_filename,
        display_order, width, height, uploaded_at
      )
    `)
    .eq("published", true)
    .order("display_order");

  const series = (seriesRaw ?? []).map((s: any) => ({
    ...s,
    cover: Array.isArray(s.cover) ? s.cover[0] ?? null : s.cover ?? null,
  })) as (Series & { cover: Photo | null })[];

  // Hero images — covers of all series
  const heroImages: string[] = series
    .map((s) => {
      if (!s.cover) return null;
      const path = s.cover.storage_path;
      return path.startsWith("http")
        ? `${path}?w=2400&q=100&auto=format&fit=crop`
        : `${supabaseUrl}/storage/v1/object/public/photos/${path}`;
    })
    .filter(Boolean) as string[];

  return (
    <HomeClient
      series={series}
      supabaseUrl={supabaseUrl}
      heroImages={heroImages.length > 0 ? heroImages : FALLBACK_IMAGES}
    />
  );
}
