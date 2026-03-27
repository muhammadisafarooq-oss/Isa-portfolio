"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
];

export function Nav() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isHero = pathname === "/";
  const isAdmin = pathname.startsWith("/admin") || pathname === "/login";

  useEffect(() => {
    if (!isHero) {
      setVisible(true);
      return;
    }

    const onScroll = () => setVisible(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHero]);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  if (isAdmin) return null;

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 px-8 py-6 flex items-center justify-between transition-opacity duration-700"
        style={{ opacity: visible || !isHero ? 1 : 0 }}
        onMouseEnter={() => setVisible(true)}
      >
        <Link
          href="/"
          className="font-serif font-light text-white text-xl tracking-tight leading-none hover:opacity-60 transition-opacity duration-300"
          style={{ letterSpacing: "-0.02em" }}
        >
          ISA
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-10">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="font-sans text-white/60 hover:text-white uppercase tracking-[0.2em] text-xs transition-colors duration-300"
                style={{
                  color: pathname.startsWith(href) ? "rgba(255,255,255,0.9)" : undefined,
                }}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 -mr-2"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span className={`block w-5 h-px bg-white/60 transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`block w-5 h-px bg-white/60 transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`block w-5 h-px bg-white/60 transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-void/95 backdrop-blur-sm flex flex-col items-center justify-center gap-8"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {LINKS.map(({ href, label }, i) => (
              <motion.div
                key={href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
              >
                <Link
                  href={href}
                  className="font-serif text-5xl font-light text-white/80 hover:text-white transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
