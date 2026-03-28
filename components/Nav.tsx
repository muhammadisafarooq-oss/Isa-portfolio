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
  const [scrolled, setScrolled] = useState(false);
  const isHero = pathname === "/";
  const isAdmin = pathname.startsWith("/admin") || pathname === "/login";

  useEffect(() => {
    if (!isHero) {
      setVisible(true);
      setScrolled(true);
      return;
    }
    const onScroll = () => {
      setVisible(window.scrollY > 40);
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHero]);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  if (isAdmin) return null;

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between transition-all duration-500"
        style={{
          opacity: visible || !isHero ? 1 : 0,
          padding: scrolled ? "14px 32px" : "24px 32px",
          background: "rgba(8, 8, 8, 0.55)",
          backdropFilter: "blur(28px) saturate(200%) brightness(0.9)",
          WebkitBackdropFilter: "blur(28px) saturate(200%) brightness(0.9)",
          borderBottom: scrolled
            ? "1px solid rgba(255,255,255,0.08)"
            : "1px solid transparent",
          boxShadow: scrolled
            ? "0 2px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)"
            : "none",
        }}
        onMouseEnter={() => isHero && setVisible(true)}
      >
        {/* Brand — typographic mark */}
        <Link href="/" className="group flex flex-col leading-none">
          <span
            className="font-serif font-light text-white tracking-tight leading-none transition-opacity duration-300 group-hover:opacity-60"
            style={{ fontSize: "1.1rem", letterSpacing: "-0.03em" }}
          >
            ISA
          </span>
          <span
            className="font-sans text-white/30 tracking-widest uppercase transition-opacity duration-300 group-hover:opacity-60"
            style={{ fontSize: "0.48rem", letterSpacing: "0.22em", marginTop: "1px" }}
          >
            The World Through Isa&apos;s Eyes
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-10">
          {LINKS.map(({ href, label }) => (
            <li key={href} className="relative">
              <Link
                href={href}
                className="font-sans text-white/60 hover:text-white uppercase tracking-[0.2em] text-xs transition-colors duration-300 py-1 block"
                style={{
                  color: pathname.startsWith(href) ? "rgba(255,255,255,0.95)" : undefined,
                }}
              >
                {label}
                {pathname.startsWith(href) && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute -bottom-1 left-0 right-0 h-px bg-white/50"
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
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
          <motion.span
            className="block w-5 h-px bg-white/70"
            animate={menuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3 }}
          />
          <motion.span
            className="block w-5 h-px bg-white/70"
            animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.2 }}
          />
          <motion.span
            className="block w-5 h-px bg-white/70"
            animate={menuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3 }}
          />
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-10"
            style={{
              background: "rgba(8, 8, 8, 0.92)",
              backdropFilter: "blur(40px)",
              WebkitBackdropFilter: "blur(40px)",
            }}
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {LINKS.map(({ href, label }, i) => (
              <motion.div
                key={href}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
              >
                <Link
                  href={href}
                  className="font-serif text-6xl font-light text-white/80 hover:text-white transition-colors tracking-tight"
                  style={{ letterSpacing: "-0.03em" }}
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
