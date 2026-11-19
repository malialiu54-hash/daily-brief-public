// ─── PageLayout ───────────────────────────────────────────────────
// Shared layout used on every page in the app.
// Contains the three elements that must always be consistent:
//   1. Background arc swirl (fixed, full screen, 18% opacity)
//   2. Nav bar (white, THE DAILY BRIEF wordmark, gray bottom border)
//   3. Page wrapper (white background, overflow clipping)
//
// Usage — dashboard (avatar in nav):
//   <PageLayout>...</PageLayout>
//
// Usage — meeting detail / admin (back link in nav):
//   <PageLayout backHref="/" backLabel="Dashboard">...</PageLayout>

import React from "react";
import AvatarMenu from "@/components/ui/AvatarMenu";

type PageLayoutProps = {
  children:   React.ReactNode;
  backHref?:  string; // when set, nav right shows "← Label" instead of avatar
  backLabel?: string; // label for the back link, defaults to "Dashboard"
};

// ─── Sub-components ───────────────────────────────────────────────

// "THE DAILY BRIEF" wordmark — A and I in DAILY are lime green (#8DC63F)
function Wordmark() {
  return (
    <span className="font-heading font-bold text-lg tracking-widest uppercase">
      <span className="text-ink">THE D</span>
      <span className="text-lime">A</span>
      <span className="text-lime">I</span>
      <span className="text-ink">LY BRIEF</span>
    </span>
  );
}

// Full-screen background swirl — two thin lime bezier arcs, 18% opacity
function BackgroundSwirl() {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none select-none opacity-[0.18]">
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <path
          d="M 1500 -100 C 1100 150 700 350 200 580 C 0 680 -150 780 -300 950"
          stroke="#8DC63F"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 1500 80 C 1050 300 600 480 100 720 C -100 820 -260 900 -420 1020"
          stroke="#8DC63F"
          strokeWidth="1"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

// ─── PageLayout ───────────────────────────────────────────────────
export default function PageLayout({
  children,
  backHref,
  backLabel = "Dashboard",
}: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-white relative overflow-hidden">

      {/* Layer 1: background swirl — behind everything */}
      <BackgroundSwirl />

      {/* Layer 2: nav bar */}
      <header className="relative bg-white border-b border-[#E5E5E5] px-6 py-4 flex items-center justify-between">
        <Wordmark />

        {/* Right side: back link when navigating into a page, avatar on home */}
        {backHref ? (
          <a
            href={backHref}
            className="text-slate text-xs font-semibold hover:text-ink transition-colors flex items-center gap-1"
          >
            <span>←</span>
            <span>{backLabel}</span>
          </a>
        ) : (
          <div className="flex items-center gap-4">
            <a
              href="/admin"
              className="text-forest text-xs font-semibold hover:text-forest/70 transition-colors"
            >
              Admin
            </a>
            <AvatarMenu />
          </div>
        )}
      </header>

      {/* Layer 3: page content — sits above the swirl */}
      <div className="relative">
        {children}
      </div>

    </div>
  );
}
