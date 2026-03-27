"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const BIO =
  "I make photographs of things that stay with me — mountains that ask nothing, cities that ask everything, concrete that pretends to be permanent. I am based somewhere between those three. I shoot with whatever light is left.";

export function AboutClient() {
  return (
    <main className="min-h-screen bg-void flex flex-col md:flex-row pt-24">
      {/* Photo — left/top */}
      <motion.div
        className="relative md:w-1/2 h-[60vw] md:h-auto overflow-hidden"
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <Image
          src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=1200&q=100&auto=format&fit=crop"
          alt="Isa — photographer"
          fill
          className="object-cover object-top"
          quality={100}
          unoptimized
        />
        {/* Gradient to void on right edge (desktop) */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-void/60 hidden md:block" />
        {/* Gradient to void on bottom (mobile) */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-void md:hidden" />
      </motion.div>

      {/* Text — right/bottom */}
      <motion.div
        className="md:w-1/2 flex flex-col justify-center px-10 md:px-20 py-20 md:py-0"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      >
        <span className="font-sans text-white/30 uppercase tracking-[0.3em] text-xs mb-8 block">
          About
        </span>
        <h1
          className="font-serif font-light text-white leading-none mb-10"
          style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)", letterSpacing: "-0.03em" }}
        >
          Isa
        </h1>
        <p
          className="font-sans text-white/60 text-base md:text-lg leading-relaxed max-w-sm"
          style={{ lineHeight: 1.75 }}
        >
          {BIO}
        </p>

        <div className="mt-16 w-8 h-px bg-white/20" />
      </motion.div>
    </main>
  );
}
