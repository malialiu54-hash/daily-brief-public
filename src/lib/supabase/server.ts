// ─── Supabase Server Client ───────────────────────────────────────
// Used in Server Components and API routes (the default in Next.js App Router).
// The server client reads cookies so it can detect the logged-in user's session.
// This is how the app knows who is making each request on the server side.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Read all cookies from the incoming request
        getAll() {
          return cookieStore.getAll();
        },
        // Write cookies back to the browser (e.g. after login/logout)
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // In Server Components, cookies can't be set — this is expected.
            // The middleware handles session refresh instead.
          }
        },
      },
    }
  );
}
