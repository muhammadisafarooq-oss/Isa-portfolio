"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { getPhotoUrl, type Series, type Photo } from "@/lib/types";
import { SeriesEditor } from "./SeriesEditor";
import { motion, AnimatePresence } from "framer-motion";

interface SeriesWithCount extends Series {
  cover: Photo | null;
  photo_count: [{ count: number }];
}

interface Props {
  initialSeries: SeriesWithCount[];
  supabaseUrl: string;
}

export function AdminDashboardClient({ initialSeries, supabaseUrl }: Props) {
  const [series, setSeries] = useState<SeriesWithCount[]>(initialSeries);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SeriesWithCount | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const supabase = createClient();

  const refresh = () => startTransition(() => router.refresh());

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    // Delete all photos from storage first
    const { data: photos } = await supabase
      .from("photos")
      .select("storage_path")
      .eq("series_id", deleteTarget.id);

    if (photos && photos.length > 0) {
      const storagePaths = photos
        .filter((p) => !p.storage_path.startsWith("http"))
        .map((p) => p.storage_path);

      if (storagePaths.length > 0) {
        await supabase.storage.from("photos").remove(storagePaths);
      }
    }

    await supabase.from("series").delete().eq("id", deleteTarget.id);

    setSeries((s) => s.filter((x) => x.id !== deleteTarget.id));
    setDeleteTarget(null);
    setDeleting(false);
    refresh();
  };

  const togglePublished = async (s: SeriesWithCount) => {
    await supabase.from("series").update({ published: !s.published }).eq("id", s.id);
    setSeries((prev) =>
      prev.map((x) => (x.id === s.id ? { ...x, published: !s.published } : x))
    );
    refresh();
  };

  if (editingId !== null) {
    return (
      <SeriesEditor
        seriesId={editingId === "new" ? null : editingId}
        supabaseUrl={supabaseUrl}
        onDone={() => {
          setEditingId(null);
          refresh();
        }}
      />
    );
  }

  return (
    <div>
      {/* Page header */}
      <div className="flex items-end justify-between mb-12">
        <div>
          <h1
            className="font-serif font-light text-white"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)", letterSpacing: "-0.03em" }}
          >
            Series
          </h1>
          <p className="font-sans text-white/30 text-sm mt-1">
            {series.length} total · {series.filter((s) => s.published).length} published
          </p>
        </div>
        <button
          onClick={() => setEditingId("new")}
          className="bg-white text-ink font-sans text-xs uppercase tracking-[0.2em] px-6 py-3 hover:bg-white/90 transition-colors"
        >
          + New Series
        </button>
      </div>

      {/* Series list */}
      {series.length === 0 ? (
        <div className="text-center py-32 border border-white/8">
          <p className="font-serif text-white/30 text-2xl font-light mb-4">No series yet</p>
          <button
            onClick={() => setEditingId("new")}
            className="font-sans text-white/50 text-xs uppercase tracking-[0.2em] hover:text-white transition-colors"
          >
            Create your first →
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {series.map((s) => {
            const coverUrl = s.cover
              ? getPhotoUrl(s.cover.storage_path, supabaseUrl, { w: 400, q: 80 })
              : null;
            const photoCount = s.photo_count?.[0]?.count ?? 0;

            return (
              <motion.div
                key={s.id}
                layout
                className="flex items-center gap-6 p-4 border border-white/8 hover:border-white/20 transition-colors bg-white/[0.02]"
              >
                {/* Thumbnail */}
                <div className="relative w-20 h-14 bg-white/5 flex-shrink-0 overflow-hidden">
                  {coverUrl ? (
                    <Image
                      src={coverUrl}
                      alt={s.title}
                      fill
                      className="object-cover"
                      unoptimized={coverUrl.startsWith("https://images.unsplash")}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-white/20 text-xs">
                      —
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h2 className="font-serif text-white text-xl font-light truncate" style={{ letterSpacing: "-0.01em" }}>
                      {s.title}
                    </h2>
                    <span
                      className={`text-xs font-sans uppercase tracking-[0.15em] px-2 py-0.5 ${
                        s.published ? "bg-emerald-500/15 text-emerald-400" : "bg-white/8 text-white/30"
                      }`}
                    >
                      {s.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="font-sans text-white/30 text-xs mt-0.5">
                    /{s.slug} · {photoCount} photo{photoCount !== 1 ? "s" : ""}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => togglePublished(s)}
                    className="px-3 py-1.5 text-xs font-sans text-white/40 hover:text-white/80 border border-white/10 hover:border-white/30 transition-colors uppercase tracking-[0.1em]"
                  >
                    {s.published ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    onClick={() => setEditingId(s.id)}
                    className="px-3 py-1.5 text-xs font-sans text-white/40 hover:text-white/80 border border-white/10 hover:border-white/30 transition-colors uppercase tracking-[0.1em]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(s)}
                    className="px-3 py-1.5 text-xs font-sans text-red-400/50 hover:text-red-400 border border-white/10 hover:border-red-400/30 transition-colors uppercase tracking-[0.1em]"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-void/90 backdrop-blur-sm px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-[#141414] border border-white/10 p-8 max-w-sm w-full"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <h3 className="font-serif font-light text-white text-2xl mb-2" style={{ letterSpacing: "-0.02em" }}>
                Delete series?
              </h3>
              <p className="font-sans text-white/50 text-sm mb-1">
                <strong className="text-white/80">{deleteTarget.title}</strong> and all its photos will be permanently removed.
              </p>
              <p className="font-sans text-red-400/70 text-xs mb-8">This cannot be undone.</p>

              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-2.5 border border-white/20 text-white/60 hover:text-white text-xs font-sans uppercase tracking-[0.15em] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 py-2.5 bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 text-xs font-sans uppercase tracking-[0.15em] transition-colors disabled:opacity-40"
                >
                  {deleting ? "Deleting…" : "Delete forever"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
