-- ============================================================
-- ISA PORTFOLIO — Seed Data (placeholder series + Unsplash photos)
-- ============================================================
-- Run AFTER 001_initial.sql
-- These use Unsplash URLs directly as storage_path for demo purposes.
-- Replace with real Supabase storage paths after uploading actual photos.
-- ============================================================

do $$
declare
  s1 uuid := gen_random_uuid();
  s2 uuid := gen_random_uuid();
  s3 uuid := gen_random_uuid();

  -- Mountains photos
  m1 uuid := gen_random_uuid(); m2 uuid := gen_random_uuid();
  m3 uuid := gen_random_uuid(); m4 uuid := gen_random_uuid();
  m5 uuid := gen_random_uuid(); m6 uuid := gen_random_uuid();
  m7 uuid := gen_random_uuid();

  -- City photos
  c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid();
  c3 uuid := gen_random_uuid(); c4 uuid := gen_random_uuid();
  c5 uuid := gen_random_uuid(); c6 uuid := gen_random_uuid();
  c7 uuid := gen_random_uuid(); c8 uuid := gen_random_uuid();

  -- Concrete photos
  k1 uuid := gen_random_uuid(); k2 uuid := gen_random_uuid();
  k3 uuid := gen_random_uuid(); k4 uuid := gen_random_uuid();
  k5 uuid := gen_random_uuid(); k6 uuid := gen_random_uuid();
begin

  -- ── Series 1: Altitudes ──────────────────────────────────
  insert into public.series (id, title, slug, description, display_order, published)
  values (s1, 'Altitudes', 'altitudes',
    'Where the air thins and the mind clarifies.',
    0, true);

  insert into public.photos (id, series_id, storage_path, original_filename, display_order) values
    (m1, s1, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', 'altitudes-01.jpg', 0),
    (m2, s1, 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b', 'altitudes-02.jpg', 1),
    (m3, s1, 'https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5', 'altitudes-03.jpg', 2),
    (m4, s1, 'https://images.unsplash.com/photo-1519681393784-d120267933ba', 'altitudes-04.jpg', 3),
    (m5, s1, 'https://images.unsplash.com/photo-1501854140801-50d01698950b', 'altitudes-05.jpg', 4),
    (m6, s1, 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e', 'altitudes-06.jpg', 5),
    (m7, s1, 'https://images.unsplash.com/photo-1434394354979-a235cd36269d', 'altitudes-07.jpg', 6);

  update public.series set cover_image_id = m1 where id = s1;

  -- ── Series 2: Between Cities ─────────────────────────────
  insert into public.series (id, title, slug, description, display_order, published)
  values (s2, 'Between Cities', 'between-cities',
    'Light that pooled in corners I was never supposed to find.',
    1, true);

  insert into public.photos (id, series_id, storage_path, original_filename, display_order) values
    (c1, s2, 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df', 'bc-01.jpg', 0),
    (c2, s2, 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b', 'bc-02.jpg', 1),
    (c3, s2, 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000', 'bc-03.jpg', 2),
    (c4, s2, 'https://images.unsplash.com/photo-1444723121867-7a241cacace9', 'bc-04.jpg', 3),
    (c5, s2, 'https://images.unsplash.com/photo-1486325212027-8081e485255e', 'bc-05.jpg', 4),
    (c6, s2, 'https://images.unsplash.com/photo-1519010470956-6d877008eaa4', 'bc-06.jpg', 5),
    (c7, s2, 'https://images.unsplash.com/photo-1496568816309-51d7c20e3b21', 'bc-07.jpg', 6),
    (c8, s2, 'https://images.unsplash.com/photo-1522083165195-3424ed129620', 'bc-08.jpg', 7);

  update public.series set cover_image_id = c1 where id = s2;

  -- ── Series 3: Concrete Grammar ───────────────────────────
  insert into public.series (id, title, slug, description, display_order, published)
  values (s3, 'Concrete Grammar', 'concrete-grammar',
    'Architecture as a language spoken in weight and shadow.',
    2, true);

  insert into public.photos (id, series_id, storage_path, original_filename, display_order) values
    (k1, s3, 'https://images.unsplash.com/photo-1486718448742-163732cd1544', 'cg-01.jpg', 0),
    (k2, s3, 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da', 'cg-02.jpg', 1),
    (k3, s3, 'https://images.unsplash.com/photo-1510798831971-1eb9628f1cef', 'cg-03.jpg', 2),
    (k4, s3, 'https://images.unsplash.com/photo-1547407139-3c56943f3e7a', 'cg-04.jpg', 3),
    (k5, s3, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00', 'cg-05.jpg', 4),
    (k6, s3, 'https://images.unsplash.com/photo-1525909002-1b05e0c869d8', 'cg-06.jpg', 5);

  update public.series set cover_image_id = k1 where id = s3;

end $$;
