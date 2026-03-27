"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface HeroClientProps {
  images: string[];
}

export function HeroClient({ images }: HeroClientProps) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    setLoaded(true);
    if (images.length <= 1) return;

    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % images.length);
    }, 6000);

    return () => clearInterval(intervalRef.current);
  }, [images.length]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-void grain">
      {/* Background crossfade */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
        >
          <Image
            src={images[current]}
            alt=""
            fill
            className="object-cover"
            quality={100}
            priority
            unoptimized={images[current].startsWith("https://images.unsplash")}
          />
          {/* Dark vignette */}
          <div className="absolute inset-0 bg-gradient-to-b from-void/70 via-void/30 to-void/80" />
        </motion.div>
      </AnimatePresence>

      {/* ISA mark — the typographic presence */}
      <motion.div
        className="absolute select-none pointer-events-none"
        style={{ left: "4vw", top: "50%", transform: "translateY(-50%)" }}
        initial={{ opacity: 0, y: 30 }}
        animate={loaded ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      >
        <span
          className="font-serif font-light text-white leading-none tracking-tighter block"
          style={{
            fontSize: "clamp(5rem, 22vw, 20rem)",
            lineHeight: 0.88,
            mixBlendMode: "normal",
            letterSpacing: "-0.04em",
          }}
        >
          ISA
        </span>
      </motion.div>

      {/* Bottom bar */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 px-8 pb-10 flex items-end justify-between"
        initial={{ opacity: 0 }}
        animate={loaded ? { opacity: 1 } : {}}
        transition={{ duration: 1, delay: 1 }}
      >
        <p
          className="font-sans text-white/40 uppercase tracking-[0.3em] text-xs"
          style={{ letterSpacing: "0.3em" }}
        >
          Photography
        </p>

        <Link
          href="/work"
          className="group flex items-center gap-4 text-white/60 hover:text-white transition-colors duration-500"
        >
          <span className="font-sans uppercase tracking-[0.2em] text-xs">
            Enter
          </span>
          <span
            className="block w-12 h-px bg-white/30 group-hover:bg-white/80 group-hover:w-20 transition-all duration-500"
          />
        </Link>
      </motion.div>

      {/* Scroll indicator dots */}
      {images.length > 1 && (
        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="w-1 rounded-full transition-all duration-500"
              style={{
                height: i === current ? "24px" : "4px",
                background: i === current ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.2)",
              }}
              aria-label={`Image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </main>
  );
}
