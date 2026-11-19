"use client";

// ─── Supabase Browser Client ──────────────────────────────────────
// Used inside Client Components (any file with "use client" at the top).
// Creates one shared Supabase connection for the browser.
// Reads your project URL and public key from environment variables.

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
