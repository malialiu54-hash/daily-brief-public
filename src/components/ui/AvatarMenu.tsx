"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AvatarMenu() {
  const router   = useRouter();
  const supabase = createClient();

  const [open,  setOpen]  = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fetch the logged-in user's email once on mount
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setEmail(user?.email ?? null);
    });
    // supabase.auth is a stable singleton — safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close the dropdown when the user clicks outside it
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* Avatar circle — click to toggle dropdown */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-8 h-8 rounded-full bg-lime flex items-center justify-center
                   flex-shrink-0 hover:opacity-80 transition-opacity"
        aria-label="Account menu"
      >
        <span className="text-forest text-xs font-bold">
          {email ? email[0].toUpperCase() : "·"}
        </span>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100
                        rounded-xl shadow-lg overflow-hidden z-50">
          {email && (
            <p className="px-4 py-3 text-slate text-xs truncate border-b border-gray-100">
              {email}
            </p>
          )}
          <button
            onClick={handleSignOut}
            className="w-full text-left px-4 py-3 text-xs font-semibold text-ink
                       hover:bg-gray-50 transition-colors"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
