"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import type { Series, Photo } from "@/lib/types";
import { getPhotoUrl } from "@/lib/types";

interface Props {
  series: Series;
  photos: Photo[];
  supabaseUrl: string;
}

export function SeriesDetailClient({ series, photos, supabaseUrl }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const openLightbox = (i: number) => setLightboxIndex(i);
  const closeLightbox = () => setLightboxIndex(null);
  const prev = () => setLightboxIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
  const next = () => setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length));

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  }, [photos.length]);

  return (
    <div className="bg-void min-h-screen" onKeyDown={handleKeyDown} tabIndex={-1}>
      {/* Header */}
      <motion.header
        className="relative h-[55vh] flex items-end pb-16 px-8 md:px-16 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        {/* Blurred cover behind title */}
        {photos[0] && (
          <div className="absolute inset-0">
            <Image
              src={getPhotoUrl(photos[0].storage_path, supabaseUrl, { w: 1600, q: 80 })}
              alt=""
              fill
              className="object-cover opacity-30 blur-sm scale-105"
              quality={80}
              unoptimized={photos[0].storage_path.startsWith("http")}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-void via-void/50 to-void/20" />
          </div>
        )}

        <div className="relative z-10">
          <Link
            href="/work"
            className="font-sans text-white/40 hover:text-white/80 uppercase tracking-[0.2em] text-xs mb-6 block transition-colors"
          >
            ← Work
          </Link>
          <h1
            className="font-serif font-light text-white leading-none"
            style={{
              fontSize: "clamp(2.5rem, 8vw, 6.5rem)",
              letterSpacing: "-0.03em",
            }}
          >
            {series.title}
          </h1>
          {series.description && (
            <p className="font-sans text-white/50 mt-4 text-base max-w-lg leading-relaxed">
              {series.description}
            </p>
          )}
          <div className="mt-6 font-sans text-white/30 text-xs uppercase tracking-[0.2em]">
            {photos.length} {photos.length === 1 ? "photograph" : "photographs"}
          </div>
        </div>
      </motion.header>

      {/* Photo scroll — alternating layouts */}
      <div ref={containerRef} className="pb-40">
        {photos.map((photo, i) => (
          <ParallaxPhoto
            key={photo.id}
            photo={photo}
            index={i}
            supabaseUrl={supabaseUrl}
            onOpen={() => openLightbox(i)}
          />
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            photos={photos}
            current={lightboxIndex}
            supabaseUrl={supabaseUrl}
            onClose={closeLightbox}
            onPrev={prev}
            onNext={next}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Parallax photo item ──────────────────────────────────────
function ParallaxPhoto({
  photo,
  index,
  supabaseUrl,
  onOpen,
}: {
  photo: Photo;
  index: number;
  supabaseUrl: string;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  const isEven = index % 2 === 0;
  // Alternate layouts: full-bleed, offset right, offset left
  const layouts = [
    "mx-0 w-full",                           // full-bleed
    "ml-auto w-10/12",                        // right-aligned
    "mr-auto w-9/12",                         // left-aligned
    "mx-auto w-11/12",                        // centered, slightly inset
  ];
  const layout = layouts[index % layouts.length];

  const url = getPhotoUrl(photo.storage_path, supabaseUrl, { w: 2000, q: 100 });

  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${layout} mb-4 md:mb-8`}
      style={{ height: "clamp(50vh, 80vh, 92vh)" }}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 1, ease: "easeOut" }}
    >
      {/* Parallax inner */}
      <motion.div className="absolute inset-0" style={{ y, scale: 1.12 }}>
        <Image
          src={url}
          alt={photo.original_filename}
          fill
          className="object-cover"
          quality={100}
          unoptimized={photo.storage_path.startsWith("http")}
          sizes="(max-width: 768px) 100vw, 90vw"
        />
      </motion.div>

      {/* Click to fullscreen */}
      <button
        className="absolute inset-0 w-full h-full group"
        onClick={onOpen}
        aria-label="View fullscreen"
      >
        <div className="absolute inset-0 bg-void/0 group-hover:bg-void/10 transition-colors duration-500" />
        <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="font-sans text-white/70 text-xs uppercase tracking-[0.2em] bg-void/60 px-3 py-1.5 rounded-sm">
            Expand
          </span>
        </div>
      </button>

      {/* Index number */}
      <div className="absolute top-6 left-6 font-sans text-white/20 text-xs tabular-nums">
        {String(index + 1).padStart(2, "0")}
      </div>
    </motion.div>
  );
}

// ── Lightbox ─────────────────────────────────────────────────
function Lightbox({
  photos,
  current,
  supabaseUrl,
  onClose,
  onPrev,
  onNext,
}: {
  photos: Photo[];
  current: number;
  supabaseUrl: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const photo = photos[current];
  const url = getPhotoUrl(photo.storage_path, supabaseUrl, { w: 2400, q: 100 });

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-void/97 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Close */}
      <button
        className="absolute top-6 right-8 font-sans text-white/50 hover:text-white text-xs uppercase tracking-[0.2em] transition-colors z-10"
        onClick={onClose}
      >
        Close ✕
      </button>

      {/* Counter */}
      <div className="absolute top-6 left-8 font-sans text-white/40 text-xs tabular-nums">
        {String(current + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
      </div>

      {/* Prev / Next */}
      <button
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-2xl transition-colors p-4 z-10"
        onClick={onPrev}
        aria-label="Previous"
      >
        ←
      </button>
      <button
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-2xl transition-colors p-4 z-10"
        onClick={onNext}
        aria-label="Next"
      >
        →
      </button>

      {/* Image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="relative w-full h-full px-16 md:px-24 py-20 flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative w-full h-full">
            <Image
              src={url}
              alt={photo.original_filename}
              fill
              className="object-contain"
              quality={100}
              unoptimized={photo.storage_path.startsWith("http")}
              sizes="100vw"
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Filename */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-white/20 text-xs">
        {photo.original_filename}
      </div>
    </motion.div>
  );
}
