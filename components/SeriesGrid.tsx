"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import type { Series, Photo } from "@/lib/types";
import { getPhotoUrl } from "@/lib/types";

interface Props {
  series: (Series & { cover: Photo | null })[];
  supabaseUrl: string;
}

const LAYOUTS = [
  { colSpan: "md:col-span-7", aspect: "aspect-[4/3]",  offset: "md:mt-0"  },
  { colSpan: "md:col-span-5", aspect: "aspect-[3/4]",  offset: "md:mt-28" },
  { colSpan: "md:col-span-4", aspect: "aspect-[3/4]",  offset: "md:mt-16" },
  { colSpan: "md:col-span-8", aspect: "aspect-[16/9]", offset: "md:mt-0"  },
  { colSpan: "md:col-span-6", aspect: "aspect-square", offset: "md:mt-10" },
  { colSpan: "md:col-span-6", aspect: "aspect-[5/4]",  offset: "md:mt-24" },
];

function SeriesCard({
  s,
  i,
  supabaseUrl,
}: {
  s: Series & { cover: Photo | null };
  i: number;
  supabaseUrl: string;
}) {
  const layout = LAYOUTS[i % LAYOUTS.length];
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-1, 1], [3, -3]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX, [-1, 1], [-4, 4]), { stiffness: 150, damping: 20 });

  const coverUrl = s.cover
    ? getPhotoUrl(s.cover.storage_path, supabaseUrl, { w: 1200, q: 90 })
    : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    mouseY.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
  };

  return (
    <motion.div
      className={`${layout.colSpan} ${layout.offset} mb-12 md:mb-20`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.85,
        ease: [0.16, 1, 0.3, 1],
        delay: (i % 3) * 0.1,
      }}
    >
      <Link href={`/work/${s.slug}`} className="group block">
        <motion.div
          ref={ref}
          className="relative"
          style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 800 }}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={handleMouseLeave}
        >
          {/* Index number — top left */}
          <div className="absolute -top-6 left-0 font-sans text-ink/20 text-xs tabular-nums z-10 select-none">
            {String(i + 1).padStart(2, "0")}
          </div>

          {/* Image container */}
          <div className={`relative ${layout.aspect} overflow-hidden bg-ink/10`}>
            {coverUrl ? (
              <Image
                src={coverUrl}
                alt={s.title}
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                quality={100}
                unoptimized={coverUrl.startsWith("https://images.unsplash")}
              />
            ) : (
              <div className="absolute inset-0 bg-ink/10" />
            )}

            {/* Overlay */}
            <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/30 transition-colors duration-500" />

            {/* Hover — title burned in */}
            <motion.div
              className="absolute inset-0 flex flex-col justify-end p-6"
              animate={hovered ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.span
                className="font-serif text-white font-light leading-tight block"
                style={{ fontSize: "clamp(1.2rem, 2.5vw, 2rem)", letterSpacing: "-0.02em" }}
                initial={{ y: 12, opacity: 0 }}
                animate={hovered ? { y: 0, opacity: 1 } : { y: 12, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {s.title}
              </motion.span>
              <motion.span
                className="font-sans text-white/60 uppercase tracking-[0.2em] text-xs mt-2 block"
                initial={{ y: 8, opacity: 0 }}
                animate={hovered ? { y: 0, opacity: 1 } : { y: 8, opacity: 0 }}
                transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              >
                View Series →
              </motion.span>
            </motion.div>
          </div>

          {/* Card label — below image (visible when not hovered) */}
          <motion.div
            className="mt-4 flex flex-col gap-1"
            animate={hovered ? { opacity: 0.4, y: -2 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h2
              className="font-serif font-light text-ink"
              style={{
                fontSize: "clamp(1.3rem, 2.8vw, 2rem)",
                letterSpacing: "-0.02em",
              }}
            >
              {s.title}
            </h2>
            {s.description && (
              <p className="font-sans text-ink/50 text-sm leading-relaxed max-w-xs">
                {s.description}
              </p>
            )}
          </motion.div>
        </motion.div>
      </Link>
    </motion.div>
  );
}

export function SeriesGrid({ series, supabaseUrl }: Props) {
  return (
    <main className="min-h-screen bg-paper text-ink pt-36 pb-40 px-8 md:px-16">
      {/* Header */}
      <motion.div
        className="mb-24"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1
          className="font-serif font-light text-ink leading-none"
          style={{ fontSize: "clamp(3rem, 9vw, 8rem)", letterSpacing: "-0.04em" }}
        >
          Work
        </h1>
        <motion.div
          className="h-px bg-ink/20 mt-6"
          initial={{ width: 0 }}
          animate={{ width: "3rem" }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        />
      </motion.div>

      {/* Asymmetric grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-0">
        {series.map((s, i) => (
          <SeriesCard key={s.id} s={s} i={i} supabaseUrl={supabaseUrl} />
        ))}
      </div>

      {series.length === 0 && (
        <div className="text-center py-40">
          <p className="font-serif text-ink/40 text-2xl font-light">No series published yet.</p>
        </div>
      )}
    </main>
  );
}
