"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Series, Photo } from "@/lib/types";
import { getPhotoUrl } from "@/lib/types";

interface Props {
  series: (Series & { cover: Photo | null })[];
  supabaseUrl: string;
}

// Asymmetric layout configs — full class strings so Tailwind JIT picks them up
const LAYOUTS = [
  { colSpan: "md:col-span-7", aspect: "aspect-[4/3]",  offset: "md:mt-0",  },
  { colSpan: "md:col-span-5", aspect: "aspect-[3/4]",  offset: "md:mt-24", },
  { colSpan: "md:col-span-4", aspect: "aspect-[3/4]",  offset: "md:mt-12", },
  { colSpan: "md:col-span-8", aspect: "aspect-[16/9]", offset: "md:mt-0",  },
  { colSpan: "md:col-span-6", aspect: "aspect-square", offset: "md:mt-8",  },
  { colSpan: "md:col-span-6", aspect: "aspect-[5/4]",  offset: "md:mt-20", },
];

export function SeriesGrid({ series, supabaseUrl }: Props) {
  return (
    <main className="min-h-screen bg-paper text-ink pt-32 pb-40 px-8 md:px-16">
      {/* Header */}
      <motion.div
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1
          className="font-serif font-light text-ink leading-none"
          style={{ fontSize: "clamp(3rem, 8vw, 7rem)", letterSpacing: "-0.03em" }}
        >
          Work
        </h1>
        <div className="w-12 h-px bg-ink/30 mt-6" />
      </motion.div>

      {/* Asymmetric grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-0">
        {series.map((s, i) => {
          const layout = LAYOUTS[i % LAYOUTS.length];
          const coverUrl = s.cover
            ? getPhotoUrl(s.cover.storage_path, supabaseUrl, { w: 1200, q: 90 })
            : null;

          return (
            <motion.div
              key={s.id}
              className={`${layout.colSpan} ${layout.offset} mb-12 md:mb-16`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.9,
                ease: [0.16, 1, 0.3, 1],
                delay: (i % 2) * 0.12,
              }}
            >
              <Link href={`/work/${s.slug}`} className="group block">
                {/* Image container */}
                <div className={`relative ${layout.aspect} overflow-hidden bg-ink/10`}>
                  {coverUrl ? (
                    <Image
                      src={coverUrl}
                      alt={s.title}
                      fill
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      quality={100}
                      unoptimized={coverUrl.startsWith("https://images.unsplash")}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-ink/10" />
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/20 transition-colors duration-500" />

                  {/* Burned-in title on hover */}
                  <div className="absolute inset-0 flex flex-col justify-end p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                    <span className="font-sans text-white uppercase tracking-[0.2em] text-xs">
                      View Series →
                    </span>
                  </div>
                </div>

                {/* Card label — below image */}
                <div className="mt-4 flex flex-col gap-1">
                  <h2
                    className="font-serif font-light text-ink transition-opacity duration-300 group-hover:opacity-60"
                    style={{
                      fontSize: "clamp(1.4rem, 3vw, 2.2rem)",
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
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {series.length === 0 && (
        <div className="text-center py-40">
          <p className="font-serif text-ink/40 text-2xl font-light">No series published yet.</p>
        </div>
      )}
    </main>
  );
}
