"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white font-sans">
      {/* Admin header */}
      <header className="border-b border-white/8 px-8 py-4 flex items-center justify-between sticky top-0 z-30 bg-[#0d0d0d]/95 backdrop-blur-sm">
        <div className="flex items-center gap-8">
          <Link href="/" className="font-serif text-white text-xl font-light" style={{ letterSpacing: "-0.02em" }}>
            ISA
          </Link>
          <span className="text-white/20 text-xs font-sans uppercase tracking-[0.2em]">Admin</span>
        </div>

        <div className="flex items-center gap-6">
          <Link
            href="/work"
            target="_blank"
            className="text-white/40 hover:text-white/80 text-xs uppercase tracking-[0.15em] transition-colors"
          >
            View Site ↗
          </Link>
          <button
            onClick={handleSignOut}
            className="text-white/30 hover:text-white/70 text-xs uppercase tracking-[0.15em] transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-8 py-12">{children}</main>
    </div>
  );
}
