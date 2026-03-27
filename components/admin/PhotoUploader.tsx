"use client";

import { useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Photo } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";

interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

const ACCEPTED = ".jpg,.jpeg,.png,.tiff,.tif,.webp,.heic,.heif";
const MAX_SIZE_MB = 50;

interface Props {
  seriesId: string;
  existingCount: number;
  supabaseUrl: string;
  onUploaded: (photos: Photo[]) => void;
}

export function PhotoUploader({ seriesId, existingCount, onUploaded }: Props) {
  const supabase = createClient();
  const [uploads, setUploads] = useState<UploadFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const updateUpload = (id: string, patch: Partial<UploadFile>) =>
    setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArr = Array.from(files).filter((f) => {
        if (f.size > MAX_SIZE_MB * 1024 * 1024) return false;
        return true;
      });

      const newUploads: UploadFile[] = fileArr.map((f) => ({
        file: f,
        id: `${Date.now()}-${Math.random()}`,
        progress: 0,
        status: "pending",
      }));

      setUploads((prev) => [...prev, ...newUploads]);

      const uploadedPhotos: Photo[] = [];
      let orderOffset = existingCount;

      for (const upload of newUploads) {
        updateUpload(upload.id, { status: "uploading", progress: 5 });

        const ext = upload.file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const storagePath = `${seriesId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

        try {
          const { error: storageErr } = await supabase.storage
            .from("photos")
            .upload(storagePath, upload.file, {
              cacheControl: "3600",
              upsert: false,
              // No resize, no compression — original preserved
            });

          if (storageErr) throw storageErr;

          updateUpload(upload.id, { progress: 80 });

          const { data: photo, error: dbErr } = await supabase
            .from("photos")
            .insert({
              series_id: seriesId,
              storage_path: storagePath,
              original_filename: upload.file.name,
              display_order: orderOffset++,
            })
            .select()
            .single();

          if (dbErr) throw dbErr;

          uploadedPhotos.push(photo as Photo);
          updateUpload(upload.id, { progress: 100, status: "done" });
        } catch (e: any) {
          updateUpload(upload.id, { status: "error", error: e.message });
        }
      }

      if (uploadedPhotos.length > 0) {
        onUploaded(uploadedPhotos);
      }

      // Clear completed after delay
      setTimeout(() => {
        setUploads((prev) => prev.filter((u) => u.status !== "done"));
      }, 2500);
    },
    [seriesId, existingCount, onUploaded, supabase]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      if (e.dataTransfer.files.length > 0) processFiles(e.dataTransfer.files);
    },
    [processFiles]
  );

  const hasActive = uploads.some((u) => u.status === "uploading" || u.status === "pending");

  return (
    <div>
      {/* Drop zone */}
      <div
        className={`relative border-2 border-dashed transition-colors duration-200 cursor-pointer ${
          dragging ? "border-white/50 bg-white/5" : "border-white/15 hover:border-white/30"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />

        <div className="py-10 px-6 text-center pointer-events-none">
          <div className="text-3xl mb-3 opacity-30">⊕</div>
          <p className="font-sans text-white/50 text-sm">
            Drop photos here, or click to browse
          </p>
          <p className="font-sans text-white/25 text-xs mt-1">
            JPEG · PNG · TIFF · WEBP · HEIC · max {MAX_SIZE_MB}MB each
          </p>
        </div>
      </div>

      {/* Upload progress */}
      <AnimatePresence>
        {uploads.length > 0 && (
          <motion.div
            className="mt-3 space-y-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            {uploads.map((u) => (
              <div key={u.id} className="flex items-center gap-3 bg-white/3 px-4 py-2.5 border border-white/8">
                {/* Status icon */}
                <span className="text-xs flex-shrink-0">
                  {u.status === "done" && <span className="text-emerald-400">✓</span>}
                  {u.status === "error" && <span className="text-red-400">✕</span>}
                  {(u.status === "uploading" || u.status === "pending") && (
                    <span className="text-white/30 animate-pulse">↑</span>
                  )}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-sans text-white/60 text-xs truncate">{u.file.name}</span>
                    {u.status === "error" ? (
                      <span className="font-sans text-red-400/70 text-xs">{u.error}</span>
                    ) : (
                      <span className="font-sans text-white/25 text-xs">{u.progress}%</span>
                    )}
                  </div>
                  <div className="h-px bg-white/8 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        u.status === "error" ? "bg-red-400/50" : u.status === "done" ? "bg-emerald-400/70" : "bg-white/40"
                      }`}
                      style={{ width: `${u.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
