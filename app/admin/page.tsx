import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = { title: "Admin — ISA" };

export default async function AdminPage() {
  const supabase = createClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const { data: series } = await supabase
    .from("series")
    .select(`
      *,
      cover:photos!series_cover_image_id_fkey(id, storage_path, original_filename, display_order, series_id, width, height, uploaded_at),
      photo_count:photos(count)
    `)
    .order("display_order");

  return (
    <AdminDashboardClient
      initialSeries={(series ?? []) as any}
      supabaseUrl={supabaseUrl}
    />
  );
}
