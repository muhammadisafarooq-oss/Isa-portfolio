import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SeriesDetailClient } from "@/components/SeriesDetailClient";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient();
  const { data } = await supabase
    .from("series")
    .select("title, description")
    .eq("slug", params.slug)
    .eq("published", true)
    .single();

  if (!data) return { title: "Not found" };
  return {
    title: data.title,
    description: data.description ?? undefined,
  };
}

export const revalidate = 60;

export default async function SeriesPage({ params }: Props) {
  const supabase = createClient();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const { data: series } = await supabase
    .from("series")
    .select("*")
    .eq("slug", params.slug)
    .eq("published", true)
    .single();

  if (!series) notFound();

  const { data: photos } = await supabase
    .from("photos")
    .select("*")
    .eq("series_id", series.id)
    .order("display_order");

  return (
    <SeriesDetailClient
      series={series}
      photos={photos ?? []}
      supabaseUrl={supabaseUrl}
    />
  );
}
