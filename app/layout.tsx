import type { Metadata } from "next";
import { Cormorant_Garamond, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { CustomCursor } from "@/components/CustomCursor";
import { AmbientAudio } from "@/components/AmbientAudio";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "The World Through Isa's Eyes", template: "%s — Isa" },
  description: "Photography by Isa — a visual journey through mountains, cities, and everything between.",
  openGraph: {
    type: "website",
    siteName: "The World Through Isa's Eyes",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${spaceGrotesk.variable}`}>
      <body className="bg-void text-white font-sans antialiased">
        <div className="scroll-progress" style={{ width: "100%" }} />
        <CustomCursor />
        <AmbientAudio />
        <Nav />
        {children}
      </body>
    </html>
  );
}
