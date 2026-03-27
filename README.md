# ISA — Photography Portfolio

A bold, editorial photography portfolio built with Next.js 14, Tailwind CSS, and Supabase.

---

## Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** with custom typography (Cormorant Garamond + Space Grotesk)
- **Framer Motion** for page transitions and parallax
- **Supabase** — Postgres (series/photos schema), Auth (single-user), Storage (zero-compression originals)
- **@dnd-kit** for drag-and-drop photo reordering in the admin panel

---

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon / public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (never expose to client)

### 2. Configure environment variables

```bash
cp .env.example .env.local
# Fill in your Supabase values
```

### 3. Run database migrations

In your Supabase dashboard, open **SQL Editor** and run each migration file in order:

```
supabase/migrations/001_initial.sql   ← schema + RLS + storage policies
supabase/migrations/002_seed.sql      ← placeholder series (optional, for demo)
```

### 4. Create the Storage bucket

In **Storage**, create a bucket:
- **Name:** `photos`
- **Public:** ✓ (enables public read URLs)
- **File size limit:** `52428800` (50 MB)
- **Allowed MIME types:** `image/jpeg, image/png, image/tiff, image/webp, image/heic`

> The storage RLS policies in `001_initial.sql` handle access control —
> public can read, only Isa can upload/delete.

### 5. Create Isa's admin account

In **Authentication → Users**, click **Add user → Create new user**:
- Enter your email and a strong password.
- No public sign-up is enabled — this is the only account.

### 6. Install dependencies and run

```bash
npm install
npm run dev
# → http://localhost:3000
```

Admin panel: `http://localhost:3000/login` (not linked from the public site)

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Hero — dramatic full-bleed crossfade |
| `/work` | Series index — asymmetric editorial grid |
| `/work/[slug]` | Series detail — parallax scroll + lightbox |
| `/about` | Minimal bio page |
| `/login` | Hidden admin login (not linked publicly) |
| `/admin` | Admin dashboard — manage series & photos |

---

## Admin Panel

- Create / edit / delete series with title, slug, description, visibility toggle
- Upload photos (drag-and-drop or file picker, multi-file, per-file progress)
- Drag-and-drop reordering of photos within a series
- Set cover image for a series (click ☆ on any photo)
- Delete photos (with confirmation modal)
- Delete entire series (cascades to all photos in DB and storage)

---

## Image handling

Originals are stored **as-is** in Supabase Storage — no re-encoding, no compression, no resizing. The upload pipeline writes the raw file bytes directly to the `photos` bucket.

For display, `next/image` serves images with `quality={100}`. Seed data uses Unsplash URLs directly — replace `storage_path` values with real Supabase paths after uploading actual photos.

---

## Deployment (Vercel)

```bash
vercel --prod
```

Set all environment variables in **Vercel → Project → Settings → Environment Variables**.

Set `NEXTAUTH_URL` (if using OAuth) or leave out — this project uses Supabase email/password auth only.

---

## Replacing placeholder images

1. Log in at `/login`
2. In Admin, create a series or edit an existing one
3. Upload your real photos via the drag-and-drop uploader
4. Set a cover image
5. Publish the series

The Unsplash seed data will be replaced by your real Supabase storage URLs as you work.
