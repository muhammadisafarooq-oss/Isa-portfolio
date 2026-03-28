"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";

interface HeroClientProps {
  images: string[];
}

export function HeroClient({ images }: HeroClientProps) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  // Mouse parallax for hero text
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 40, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 40, damping: 20 });

  useEffect(() => {
    setLoaded(true);
    if (images.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % images.length);
    }, 5000);
    return () => clearInterval(intervalRef.current);
  }, [images.length]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { innerWidth, innerHeight } = window;
    mouseX.set(((e.clientX / innerWidth) - 0.5) * 18);
    mouseY.set(((e.clientY / innerHeight) - 0.5) * 10);
  };

  return (
    <main
      className="relative w-screen h-screen overflow-hidden bg-void grain"
      onMouseMove={handleMouseMove}
    >
      {/* Background crossfade — faster at 1.5s */}
      <AnimatePresence initial={false}>
        <motion.div
          key={current}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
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
          <div className="absolute inset-0 bg-gradient-to-b from-void/60 via-void/25 to-void/85" />
        </motion.div>
      </AnimatePresence>

      {/* ISA — giant typographic mark with mouse parallax */}
      <motion.div
        className="absolute select-none pointer-events-none"
        style={{
          left: "4vw",
          top: "50%",
          translateY: "-50%",
          x: springX,
          y: springY,
        }}
        initial={{ opacity: 0, y: 60 }}
        animate={loaded ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      >
        <span
          className="font-serif font-light text-white leading-none tracking-tighter block"
          style={{
            fontSize: "clamp(5rem, 22vw, 20rem)",
            lineHeight: 0.86,
            letterSpacing: "-0.04em",
          }}
        >
          ISA
        </span>

        {/* Subtitle — fades in after ISA */}
        <motion.p
          className="font-sans text-white/35 uppercase mt-3"
          style={{ fontSize: "clamp(0.5rem, 1vw, 0.75rem)", letterSpacing: "0.32em" }}
          initial={{ opacity: 0, y: 10 }}
          animate={loaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          The World Through Isa&apos;s Eyes
        </motion.p>
      </motion.div>

      {/* Bottom bar */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 px-8 pb-10 flex items-end justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={loaded ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, delay: 1.1 }}
      >
        <p
          className="font-sans text-white/35 uppercase tracking-[0.3em] text-xs"
        >
          Photography
        </p>

        <Link
          href="/work"
          className="group flex items-center gap-4 text-white/60 hover:text-white transition-colors duration-400"
        >
          <span className="font-sans uppercase tracking-[0.2em] text-xs">Enter</span>
          <motion.span
            className="block h-px bg-white/30 group-hover:bg-white/80"
            initial={{ width: "3rem" }}
            whileHover={{ width: "5rem" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "3rem" }}
          />
        </Link>
      </motion.div>

      {/* Slide progress dots */}
      {images.length > 1 && (
        <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-2">
          {images.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => {
                clearInterval(intervalRef.current);
                setCurrent(i);
              }}
              className="rounded-full origin-center"
              animate={{
                height: i === current ? "24px" : "4px",
                background: i === current ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.2)",
              }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ width: "2px" }}
              aria-label={`Image ${i + 1}`}
            />
          ))}
        </div>
      )}

      {/* Scroll hint — pulses once */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={loaded ? { opacity: [0, 0.4, 0] } : {}}
        transition={{ duration: 3, delay: 2.5, ease: "easeInOut" }}
      >
        <div className="w-px h-8 bg-white/30" />
      </motion.div>
    </main>
  );
}
