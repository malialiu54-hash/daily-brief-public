"use client";

// ─── Login Page ───────────────────────────────────────────────────
// Light, clean, editorial. White background throughout.
// Lime green (#8DC63F) as a single thin accent only.
// Forest green (#1B4332) on the Sign In button only.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  // ─── Form state ─────────────────────────────────────────────────
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  // ─── Submit handler ──────────────────────────────────────────────
  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Incorrect email or password. Please try again.");
      setLoading(false);
      return;
    }

    // Refresh so middleware picks up the session, then go to dashboard
    router.refresh();
    router.push("/");
  }

  // ─── UI ──────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="w-full max-w-sm">

        {/* ── Wordmark ────────────────────────────────────────────── */}
        <div className="mb-12">
          {/* Lime accent line — the only color on the page besides the button */}
          <div className="w-8 h-0.5 bg-lime mb-6" />
          <h1 className="font-heading text-4xl font-bold tracking-tight leading-none mb-2">
            <span className="text-ink">THE D</span><span className="text-lime">AI</span><span className="text-ink">LY BRIEF</span>
          </h1>
          <p className="text-slate text-sm">
            Sign in to your account
          </p>
        </div>

        {/* ── Form ────────────────────────────────────────────────── */}
        <form onSubmit={handleSignIn} className="space-y-6">

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-ink uppercase tracking-widest mb-2"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-0 py-3 bg-transparent border-0 border-b border-gray-200
                         text-ink text-sm placeholder:text-slate/40
                         focus:outline-none focus:border-ink transition-colors"
              placeholder="Enter your email"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-ink uppercase tracking-widest mb-2"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-0 py-3 bg-transparent border-0 border-b border-gray-200
                         text-ink text-sm placeholder:text-slate/40
                         focus:outline-none focus:border-ink transition-colors"
              placeholder="••••••••"
            />
          </div>

          {/* Error — only shown on failed login */}
          {error && (
            <p className="text-red-500 text-xs">{error}</p>
          )}

          {/* Sign in button — forest green, full width */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-forest hover:bg-forest/90 disabled:bg-forest/40
                         text-white font-semibold text-sm tracking-wide
                         py-3.5 rounded-lg transition-colors
                         focus:outline-none focus:ring-2 focus:ring-forest focus:ring-offset-2"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </div>

        </form>


      </div>
    </main>
  );
}
