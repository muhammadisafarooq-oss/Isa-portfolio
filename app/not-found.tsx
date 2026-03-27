import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-void flex flex-col items-center justify-center text-center px-6">
      <span
        className="font-serif font-light text-white/10 block leading-none"
        style={{ fontSize: "clamp(6rem, 20vw, 18rem)", letterSpacing: "-0.05em" }}
      >
        404
      </span>
      <p className="font-sans text-white/30 text-sm uppercase tracking-[0.25em] -mt-4 mb-10">
        Not found
      </p>
      <Link
        href="/"
        className="font-sans text-white/40 hover:text-white text-xs uppercase tracking-[0.2em] transition-colors"
      >
        Return home →
      </Link>
    </main>
  );
}
