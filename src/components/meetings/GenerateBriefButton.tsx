"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { meetingId: string };

export default function GenerateBriefButton({ meetingId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-summary", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ meetingId }),
      });

      // Parse JSON — if the server returned HTML (e.g. a Next.js error page)
      // this will throw and be caught below with a clear message
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? `Server error ${res.status} — check the terminal`);
        setLoading(false);
        return;
      }

      // Success — reload the server component so brief_data renders
      router.refresh();
    } catch (err) {
      setError(`Request failed: ${err instanceof Error ? err.message : "unknown error"}`);
      setLoading(false);
    }
  }

  return (
    <div className="py-4">
      <p className="text-slate text-sm mb-4">
        No brief generated yet. Generate one to see company insights,
        talking points, and key people for this meeting.
      </p>
      <button
        onClick={handleClick}
        disabled={loading}
        className="bg-forest hover:bg-forest/90 disabled:bg-forest/40
                   text-white text-xs font-semibold px-4 py-2.5 rounded-lg
                   transition-colors"
      >
        {loading ? "Generating…" : "Generate Brief"}
      </button>
      {error && (
        <p className="text-red-500 text-xs mt-3">{error}</p>
      )}
    </div>
  );
}
