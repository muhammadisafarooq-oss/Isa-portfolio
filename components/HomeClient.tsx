"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from "framer-motion";
import type { Series, Photo } from "@/lib/types";
import { getPhotoUrl } from "@/lib/types";

interface SeriesWithCover extends Series {
  cover: Photo | null;
}

interface Props {
  series: SeriesWithCover[];
  supabaseUrl: string;
  heroImages: string[];
}

export function HomeClient({ series, supabaseUrl, heroImages }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSection, setCurrentSection] = useState(0);
  const total = 1 + series.length;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => {
      const idx = Math.round(el.scrollTop / window.innerHeight);
      setCurrentSection(idx);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (i: number) => {
    containerRef.current?.scrollTo({
      top: i * window.innerHeight,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Full-page scroll container */}
      <div
        ref={containerRef}
        className="fixed inset-0 overflow-y-scroll"
        style={{ scrollSnapType: "y mandatory" }}
      >
        {/* 0 — Editorial hero */}
        <HeroSection
          heroImages={heroImages}
          onScrollDown={() => scrollTo(1)}
        />

        {/* 1…N — Each series */}
        {series.map((s, i) => (
          <SeriesSection
            key={s.id}
            s={s}
            index={i}
            total={series.length}
            supabaseUrl={supabaseUrl}
          />
        ))}
      </div>

      {/* Right-side section dots */}
      <div className="fixed right-7 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2 pointer-events-auto">
        {Array.from({ length: total }).map((_, i) => (
          <motion.button
            key={i}
            onClick={() => scrollTo(i)}
            className="rounded-full"
            animate={{
              height: i === currentSection ? "24px" : "4px",
              background:
                i === currentSection
                  ? "rgba(255,255,255,0.85)"
                  : "rgba(255,255,255,0.22)",
            }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "2px" }}
            aria-label={`Section ${i + 1}`}
          />
        ))}
      </div>
    </>
  );
}

// ── Hero section — editorial title ──────────────────────────────
function HeroSection({
  heroImages,
  onScrollDown,
}: {
  heroImages: string[];
  onScrollDown: () => void;
}) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 35, damping: 18 });
  const springY = useSpring(mouseY, { stiffness: 35, damping: 18 });

  useEffect(() => {
    setLoaded(true);
    if (heroImages.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(intervalRef.current);
  }, [heroImages.length]);

  return (
    <section
      className="relative w-full overflow-hidden bg-void grain"
      style={{ height: "100vh", scrollSnapAlign: "start" }}
      onMouseMove={(e) => {
        mouseX.set(((e.clientX / window.innerWidth) - 0.5) * 22);
        mouseY.set(((e.clientY / window.innerHeight) - 0.5) * 12);
      }}
    >
      {/* Crossfade background */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
        >
          <Image
            src={heroImages[current]}
            alt=""
            fill
            className="object-cover"
            quality={100}
            priority
            unoptimized={heroImages[current].startsWith("https://images.unsplash")}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-void/55 via-void/20 to-void/88" />
        </motion.div>
      </AnimatePresence>

      {/* Editorial title — mouse parallax */}
      <motion.div
        className="absolute inset-0 flex flex-col justify-center px-10 md:px-20 select-none pointer-events-none"
        style={{ x: springX, y: springY }}
      >
        {/* "The World" — hairline label above */}
        <motion.p
          className="font-sans text-white/45 uppercase mb-2 md:mb-3"
          style={{ fontSize: "clamp(0.55rem, 1vw, 0.75rem)", letterSpacing: "0.5em" }}
          initial={{ opacity: 0, y: 16 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          The World
        </motion.p>

        {/* "Through" — the hero word */}
        <motion.h1
          className="font-serif font-light italic text-white leading-none"
          style={{
            fontSize: "clamp(4.5rem, 17vw, 15rem)",
            letterSpacing: "-0.04em",
            lineHeight: 0.87,
          }}
          initial={{ opacity: 0, y: 40 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.3, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          Through
        </motion.h1>

        {/* "Isa's Eyes" — grounded below */}
        <motion.p
          className="font-sans text-white/75 mt-3 md:mt-5 ml-1"
          style={{
            fontSize: "clamp(0.95rem, 2.8vw, 2.2rem)",
            letterSpacing: "0.06em",
            fontWeight: 300,
          }}
          initial={{ opacity: 0, y: 18 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          Isa&apos;s Eyes
        </motion.p>
      </motion.div>

      {/* Scroll prompt */}
      <motion.button
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-white/35 hover:text-white/60 transition-colors pointer-events-auto"
        onClick={onScrollDown}
        initial={{ opacity: 0 }}
        animate={loaded ? { opacity: 1 } : {}}
        transition={{ delay: 2 }}
      >
        <span
          className="font-sans uppercase"
          style={{ fontSize: "0.6rem", letterSpacing: "0.4em" }}
        >
          Explore
        </span>
        <motion.div
          className="w-px bg-white/30 rounded-full"
          animate={{ height: ["14px", "28px", "14px"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.button>

      {/* Image dots */}
      {heroImages.length > 1 && (
        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-2">
          {heroImages.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => setCurrent(i)}
              className="rounded-full"
              animate={{
                height: i === current ? "22px" : "4px",
                background:
                  i === current
                    ? "rgba(255,255,255,0.8)"
                    : "rgba(255,255,255,0.18)",
              }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "2px" }}
              aria-label={`Image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// ── Series section — full-bleed, title overlay ──────────────────
function SeriesSection({
  s,
  index,
  total,
  supabaseUrl,
}: {
  s: SeriesWithCover;
  index: number;
  total: number;
  supabaseUrl: string;
}) {
  const coverUrl = s.cover
    ? getPhotoUrl(s.cover.storage_path, supabaseUrl, { w: 2400, q: 100 })
    : null;

  const [hovered, setHovered] = useState(false);

  return (
    <section
      className="relative w-full overflow-hidden bg-void"
      style={{ height: "100vh", scrollSnapAlign: "start" }}
    >
      {/* Full-bleed cover */}
      {coverUrl && (
        <motion.div
          className="absolute inset-0"
          animate={{ scale: hovered ? 1.04 : 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <Image
            src={coverUrl}
            alt={s.title}
            fill
            className="object-cover"
            quality={100}
            unoptimized={coverUrl.startsWith("https://images.unsplash")}
          />
        </motion.div>
      )}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-void/92 via-void/35 to-void/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-void/40 to-transparent" />

      {/* Series number — top right */}
      <div className="absolute top-8 right-12 font-sans text-white/20 tabular-nums"
        style={{ fontSize: "0.7rem", letterSpacing: "0.15em" }}
      >
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>

      {/* Content — bottom */}
      <div className="absolute inset-0 flex flex-col justify-end px-10 md:px-20 pb-16 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <p
            className="font-sans text-white/40 uppercase mb-4"
            style={{ fontSize: "0.65rem", letterSpacing: "0.4em" }}
          >
            Series
          </p>
          <h2
            className="font-serif font-light text-white leading-none mb-4"
            style={{
              fontSize: "clamp(2.5rem, 8vw, 7rem)",
              letterSpacing: "-0.03em",
            }}
          >
            {s.title}
          </h2>
          {s.description && (
            <p className="font-sans text-white/50 max-w-md leading-relaxed mb-8"
              style={{ fontSize: "clamp(0.85rem, 1.4vw, 1rem)" }}
            >
              {s.description}
            </p>
          )}
          <Link
            href={`/work/${s.slug}`}
            className="group inline-flex items-center gap-4 text-white/55 hover:text-white transition-colors duration-400"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <span
              className="font-sans uppercase"
              style={{ fontSize: "0.7rem", letterSpacing: "0.25em" }}
            >
              Enter Series
            </span>
            <motion.span
              className="block h-px bg-white/30 group-hover:bg-white/80"
              animate={{ width: hovered ? "5rem" : "3rem" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
