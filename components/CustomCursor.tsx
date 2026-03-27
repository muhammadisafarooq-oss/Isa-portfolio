"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor() {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const scale = useMotionValue(1);

  const springConfig = { damping: 28, stiffness: 350, mass: 0.5 };
  const springX = useSpring(cursorX, springConfig);
  const springY = useSpring(cursorY, springConfig);
  const springScale = useSpring(scale, { damping: 20, stiffness: 300 });

  const visible = useRef(false);

  useEffect(() => {
    // Only activate on pointer-fine devices (desktop)
    if (!window.matchMedia("(pointer: fine)").matches) return;

    document.body.classList.add("cursor-active");

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!visible.current) {
        visible.current = true;
      }
    };

    const onEnterClickable = () => scale.set(2.5);
    const onLeaveClickable = () => scale.set(1);
    const onMouseDown = () => scale.set(0.8);
    const onMouseUp = () => scale.set(1);

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    const addListeners = (el: Element) => {
      el.addEventListener("mouseenter", onEnterClickable);
      el.addEventListener("mouseleave", onLeaveClickable);
    };

    const observer = new MutationObserver(() => {
      document.querySelectorAll("a, button, [role='button'], [data-cursor-large]").forEach(addListeners);
    });

    observer.observe(document.body, { childList: true, subtree: true });
    document.querySelectorAll("a, button, [role='button']").forEach(addListeners);

    return () => {
      document.body.classList.remove("cursor-active");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      observer.disconnect();
    };
  }, [cursorX, cursorY, scale]);

  return (
    <motion.div
      className="fixed top-0 left-0 z-[9998] pointer-events-none hidden md:block"
      style={{
        x: springX,
        y: springY,
        scale: springScale,
        translateX: "-50%",
        translateY: "-50%",
      }}
    >
      <div
        className="rounded-full mix-blend-difference"
        style={{
          width: 10,
          height: 10,
          background: "white",
        }}
      />
    </motion.div>
  );
}
