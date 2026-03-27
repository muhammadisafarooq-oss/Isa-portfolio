"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Series, Photo } from "@/lib/types";
import { getPhotoUrl } from "@/lib/types";
import { PhotoUploader } from "./PhotoUploader";
import { SortablePhotoGrid } from "./SortablePhotoGrid";
import { motion } from "framer-motion";

interface Props {
  seriesId: string | null;      // null = creating new
  supabaseUrl: string;
  onDone: () => void;
}

export function SeriesEditor({ seriesId, supabaseUrl, onDone }: Props) {
  const supabase = createClient();
  const isNew = seriesId === null;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [series, setSeries] = useState<Series | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [published, setPublished] = useState(false);
  const [coverId, setCoverId] = useState<string | null>(null);

  const [deletePhotoTarget, setDeletePhotoTarget] = useState<Photo | null>(null);
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing series data
  useEffect(() => {
    if (isNew) return;

    (async () => {
      const [{ data: s }, { data: p }] = await Promise.all([
        supabase.from("series").select("*").eq("id", seriesId!).single(),
        supabase.from("photos").select("*").eq("series_id", seriesId!).order("display_order"),
      ]);

      if (s) {
        setSeries(s);
        setTitle(s.title);
        setSlug(s.slug);
        setDescription(s.description ?? "");
        setPublished(s.published);
        setCoverId(s.cover_image_id ?? null);
      }
      setPhotos(p ?? []);
      setLoading(false);
    })();
  }, [seriesId]);

  // Auto-slug from title when creating
  useEffect(() => {
    if (!isNew) return;
    setSlug(
      title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim()
    );
  }, [title, isNew]);

  const handleSave = async () => {
    if (!title || !slug) { setError("Title and slug are required."); return; }
    setSaving(true);
    setError(null);

    try {
      if (isNew) {
        const { data, error: err } = await supabase
          .from("series")
          .insert({ title, slug, description: description || null, published, cover_image_id: coverId })
          .select()
          .single();

        if (err) throw err;
        onDone();
      } else {
        const { error: err } = await supabase
          .from("series")
          .update({ title, slug, description: description || null, published, cover_image_id: coverId })
          .eq("id", seriesId!);

        if (err) throw err;
        onDone();
      }
    } catch (e: any) {
      setError(e.message ?? "Something went wrong.");
      setSaving(false);
    }
  };

  const handlePhotosUploaded = (newPhotos: Photo[]) => {
    setPhotos((prev) => [...prev, ...newPhotos]);
    if (!coverId && newPhotos.length > 0) setCoverId(newPhotos[0].id);
  };

  const handleReorder = async (reordered: Photo[]) => {
    setPhotos(reordered);
    // Persist new order
    await Promise.all(
      reordered.map((p, i) =>
        supabase.from("photos").update({ display_order: i }).eq("id", p.id)
      )
    );
  };

  const confirmDeletePhoto = async () => {
    if (!deletePhotoTarget) return;
    setDeletingPhoto(true);

    if (!deletePhotoTarget.storage_path.startsWith("http")) {
      await supabase.storage.from("photos").remove([deletePhotoTarget.storage_path]);
    }

    await supabase.from("photos").delete().eq("id", deletePhotoTarget.id);

    setPhotos((prev) => prev.filter((p) => p.id !== deletePhotoTarget.id));
    if (coverId === deletePhotoTarget.id) setCoverId(photos.find((p) => p.id !== deletePhotoTarget.id)?.id ?? null);
    setDeletePhotoTarget(null);
    setDeletingPhoto(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-40">
        <span className="font-sans text-white/30 text-sm uppercase tracking-[0.2em]">Loading…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      {/* Back */}
      <button
        onClick={onDone}
        className="font-sans text-white/40 hover:text-white/80 text-xs uppercase tracking-[0.2em] mb-10 block transition-colors"
      >
        ← Back to series
      </button>

      <h1
        className="font-serif font-light text-white mb-10"
        style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", letterSpacing: "-0.03em" }}
      >
        {isNew ? "New Series" : title || "Edit Series"}
      </h1>

      {/* Metadata form */}
      <div className="space-y-4 mb-12">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-sans text-white/40 text-xs uppercase tracking-[0.15em] block mb-2">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Series title"
              className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/20 font-sans text-sm px-4 py-3 outline-none focus:border-white/30 transition-colors"
            />
          </div>
          <div>
            <label className="font-sans text-white/40 text-xs uppercase tracking-[0.15em] block mb-2">Slug</label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="url-slug"
              className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/20 font-sans text-sm px-4 py-3 outline-none focus:border-white/30 transition-colors font-mono"
            />
          </div>
        </div>

        <div>
          <label className="font-sans text-white/40 text-xs uppercase tracking-[0.15em] block mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short line describing this series…"
            rows={2}
            className="w-full bg-white/5 border border-white/10 text-white placeholder:text-white/20 font-sans text-sm px-4 py-3 outline-none focus:border-white/30 transition-colors resize-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPublished((p) => !p)}
            className={`relative w-10 h-5 rounded-full transition-colors ${published ? "bg-emerald-500" : "bg-white/15"}`}
            role="switch"
            aria-checked={published}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${published ? "translate-x-5" : ""}`} />
          </button>
          <span className="font-sans text-white/50 text-sm">
            {published ? "Published" : "Draft"}
          </span>
        </div>
      </div>

      {/* Photo uploader — only after series exists or when editing */}
      {!isNew && (
        <>
          <div className="mb-8">
            <h2 className="font-sans text-white/40 text-xs uppercase tracking-[0.2em] mb-4">
              Photos ({photos.length})
            </h2>
            <PhotoUploader
              seriesId={seriesId!}
              existingCount={photos.length}
              supabaseUrl={supabaseUrl}
              onUploaded={handlePhotosUploaded}
            />
          </div>

          {photos.length > 0 && (
            <div className="mb-12">
              <p className="font-sans text-white/30 text-xs mb-4 uppercase tracking-[0.15em]">
                Drag to reorder · Click star to set cover
              </p>
              <SortablePhotoGrid
                photos={photos}
                coverId={coverId}
                supabaseUrl={supabaseUrl}
                onReorder={handleReorder}
                onSetCover={setCoverId}
                onDeleteRequest={setDeletePhotoTarget}
              />
            </div>
          )}
        </>
      )}

      {isNew && (
        <div className="mb-12 p-6 border border-white/8 text-center">
          <p className="font-sans text-white/30 text-sm">
            Save this series first, then you&apos;ll be able to upload photos.
          </p>
        </div>
      )}

      {error && (
        <p className="font-sans text-red-400/80 text-sm mb-4">{error}</p>
      )}

      {/* Save */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-white text-ink font-sans text-xs uppercase tracking-[0.2em] px-8 py-3 hover:bg-white/90 transition-colors disabled:opacity-40"
        >
          {saving ? "Saving…" : isNew ? "Create Series" : "Save Changes"}
        </button>
        <button
          onClick={onDone}
          className="font-sans text-white/30 hover:text-white/60 text-xs uppercase tracking-[0.2em] transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Delete photo modal */}
      {deletePhotoTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/90 backdrop-blur-sm px-6">
          <div className="bg-[#141414] border border-white/10 p-8 max-w-xs w-full">
            <h3 className="font-serif text-white text-xl font-light mb-2">Delete photo?</h3>
            <p className="font-sans text-white/40 text-sm mb-2">{deletePhotoTarget.original_filename}</p>
            <p className="font-sans text-red-400/60 text-xs mb-6">Permanently removed from storage.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletePhotoTarget(null)}
                className="flex-1 py-2 border border-white/15 text-white/50 text-xs font-sans uppercase tracking-[0.1em] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeletePhoto}
                disabled={deletingPhoto}
                className="flex-1 py-2 bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-sans uppercase tracking-[0.1em] hover:bg-red-500/30 transition-colors disabled:opacity-40"
              >
                {deletingPhoto ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
