-- ============================================================
-- ISA PORTFOLIO — Initial Schema
-- ============================================================

-- Series table
create table public.series (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  slug         text not null unique,
  description  text,
  cover_image_id uuid,               -- FK added after photos table
  published    boolean not null default false,
  display_order integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Photos table
create table public.photos (
  id               uuid primary key default gen_random_uuid(),
  series_id        uuid not null references public.series(id) on delete cascade,
  storage_path     text not null,     -- Supabase Storage path OR full external URL for seeds
  original_filename text not null,
  display_order    integer not null default 0,
  width            integer,
  height           integer,
  uploaded_at      timestamptz not null default now()
);

-- Back-fill the FK now that photos exists
alter table public.series
  add constraint series_cover_image_id_fkey
  foreign key (cover_image_id) references public.photos(id) on delete set null;

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger series_updated_at
  before update on public.series
  for each row execute function public.set_updated_at();

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.series enable row level security;
alter table public.photos enable row level security;

-- Public: read published series only
create policy "public_read_published_series"
  on public.series for select
  using (published = true);

-- Authenticated (Isa): full access
create policy "auth_all_series"
  on public.series for all
  to authenticated
  using (true)
  with check (true);

-- Public: read photos that belong to published series
create policy "public_read_photos"
  on public.photos for select
  using (
    exists (
      select 1 from public.series s
      where s.id = series_id and s.published = true
    )
  );

-- Authenticated (Isa): full access
create policy "auth_all_photos"
  on public.photos for all
  to authenticated
  using (true)
  with check (true);

-- ============================================================
-- Storage Bucket
-- ============================================================

-- Run this in the Supabase dashboard Storage section, or via API:
-- Create a bucket named "photos" with:
--   public: true
--   file size limit: 50MB (adjust as needed)
--   allowed mime types: image/jpeg, image/png, image/tiff, image/webp, image/heic

-- Storage RLS (applied after bucket creation):
-- insert into storage.buckets (id, name, public) values ('photos', 'photos', true);

-- Allow authenticated uploads
create policy "auth_upload_photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'photos');

create policy "auth_update_photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'photos');

create policy "auth_delete_photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'photos');

-- Allow public reads
create policy "public_read_photos_storage"
  on storage.objects for select
  using (bucket_id = 'photos');

-- ============================================================
-- Indexes
-- ============================================================

create index photos_series_id_order on public.photos(series_id, display_order);
create index series_slug on public.series(slug);
create index series_display_order on public.series(display_order);
