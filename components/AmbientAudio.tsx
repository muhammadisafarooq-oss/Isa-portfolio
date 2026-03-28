"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function AmbientAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  // Start on first user interaction
  useEffect(() => {
    const start = () => {
      if (started) return;
      setStarted(true);
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = 0;
      audio.play().then(() => {
        setPlaying(true);
        // Fade in over 3s
        let vol = 0;
        const fade = setInterval(() => {
          vol = Math.min(vol + 0.01, 0.22);
          audio.volume = vol;
          if (vol >= 0.22) clearInterval(fade);
        }, 100);
      }).catch(() => {});
    };

    window.addEventListener("click", start, { once: true });
    window.addEventListener("scroll", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("click", start);
      window.removeEventListener("scroll", start);
      window.removeEventListener("keydown", start);
    };
  }, [started]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      // Fade out
      let vol = audio.volume;
      const fade = setInterval(() => {
        vol = Math.max(vol - 0.02, 0);
        audio.volume = vol;
        if (vol <= 0) { audio.pause(); clearInterval(fade); }
      }, 60);
      setPlaying(false);
    } else {
      audio.play().then(() => {
        let vol = 0;
        const fade = setInterval(() => {
          vol = Math.min(vol + 0.01, 0.22);
          audio.volume = vol;
          if (vol >= 0.22) clearInterval(fade);
        }, 100);
        setPlaying(true);
      }).catch(() => {});
    }
  };

  return (
    <>
      {/* Hidden audio element — drop ambient.mp3 into /public/audio/ */}
      <audio
        ref={audioRef}
        loop
        preload="auto"
        src="/audio/ambient.mp3"
      />

      {/* Mute/unmute button — bottom left, barely visible */}
      <motion.button
        onClick={toggle}
        className="fixed bottom-8 left-8 z-50 flex items-center gap-2 text-white/30 hover:text-white/70 transition-colors duration-300 group"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3 }}
        aria-label={playing ? "Mute ambient sound" : "Play ambient sound"}
      >
        {playing ? (
          // Sound wave icon
          <span className="flex items-end gap-0.5 h-3">
            {[0.4, 0.8, 1, 0.6, 0.9].map((h, i) => (
              <motion.span
                key={i}
                className="block w-0.5 bg-white/40 rounded-full"
                animate={{ scaleY: [h, h * 0.4, h] }}
                transition={{
                  duration: 0.8 + i * 0.15,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.1,
                }}
                style={{ height: "12px", transformOrigin: "bottom" }}
              />
            ))}
          </span>
        ) : (
          <span className="flex items-end gap-0.5 h-3">
            {[1, 1, 1, 1, 1].map((_, i) => (
              <span
                key={i}
                className="block w-0.5 bg-white/20 rounded-full"
                style={{ height: "4px" }}
              />
            ))}
          </span>
        )}
        <span
          className="font-sans uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ fontSize: "0.55rem" }}
        >
          {playing ? "Sound" : "Sound off"}
        </span>
      </motion.button>
    </>
  );
}
