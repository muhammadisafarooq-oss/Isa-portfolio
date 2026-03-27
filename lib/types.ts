export interface Series {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_id: string | null;
  published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  cover?: Photo | null;
}

export interface Photo {
  id: string;
  series_id: string;
  storage_path: string;
  original_filename: string;
  display_order: number;
  width: number | null;
  height: number | null;
  uploaded_at: string;
}

export interface SeriesWithPhotos extends Series {
  photos: Photo[];
}

// Derives a display URL from storage_path.
// Seeds use full Unsplash URLs; real uploads use Supabase storage paths.
export function getPhotoUrl(
  storage_path: string,
  supabaseUrl: string,
  params?: { w?: number; q?: number }
): string {
  if (storage_path.startsWith("http")) {
    // External URL (Unsplash seeds) — append size params
    const url = new URL(storage_path);
    if (params?.w) url.searchParams.set("w", String(params.w));
    if (params?.q) url.searchParams.set("q", String(params.q ?? 100));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    return url.toString();
  }
  // Supabase Storage path
  return `${supabaseUrl}/storage/v1/object/public/photos/${storage_path}`;
}
