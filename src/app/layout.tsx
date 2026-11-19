import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// ─── Google Fonts ────────────────────────────────────────────────
// Inter: the only font used throughout the app
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// ─── Page metadata ───────────────────────────────────────────────
export const metadata: Metadata = {
  title: "The Daily Brief",
  description: "Meeting intelligence for Acme Co",
};

// ─── Root layout ─────────────────────────────────────────────────
// Wraps every page in the app. The font CSS variable is set here
// so Tailwind's font-body and font-heading classes work everywhere.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-body antialiased bg-white text-ink">
        {children}
      </body>
    </html>
  );
}
