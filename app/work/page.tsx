import { createClient } from "@/lib/supabase/server";
import type { Series, Photo } from "@/lib/types";
import { SeriesGrid } from "@/components/SeriesGrid";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Work" };
export const revalidate = 60;

export default async function WorkPage() {
  const supabase = createClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const { data } = await supabase
    .from("series")
    .select(`
      id, title, slug, description, cover_image_id, published, display_order, created_at, updated_at,
      cover:photos!series_cover_image_id_fkey(id, storage_path, original_filename, display_order, series_id, width, height, uploaded_at)
    `)
    .eq("published", true)
    .order("display_order");

  const series = (data ?? []) as unknown as (Series & { cover: Photo | null })[];

  return <SeriesGrid series={series} supabaseUrl={supabaseUrl} />;
}
