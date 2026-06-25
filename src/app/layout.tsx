import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LaunchGuard AI — Validate Before You Build",
  description: "AI-powered business validation platform. Validate brand names, trademarks, domains, competitors, SEO, and more before you launch.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  );
}
