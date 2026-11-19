"use client";

// ─── Accordion Component ─────────────────────────────────────────
// Every section of the app lives inside a collapsible accordion.
// This is the shared component used everywhere.
//
// Usage:
//   <Accordion title="Company Overview">
//     <p>Content goes here</p>
//   </Accordion>

import { useState } from "react";

type AccordionProps = {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean; // open on first render? defaults to true
};

export default function Accordion({
  title,
  children,
  defaultOpen = true,
}: AccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-lime/30 py-4">
      {/* Clickable header row */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left group"
        aria-expanded={isOpen}
      >
        <span className="font-heading text-lg text-ink">{title}</span>

        {/* Chevron rotates when open */}
        <span
          className={`text-lime transition-transform duration-300 ${
            isOpen ? "rotate-180" : "rotate-0"
          }`}
        >
          ▾
        </span>
      </button>

      {/* Collapsible content */}
      {isOpen && (
        <div className="mt-3 text-slate text-sm leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}
