"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  meetingId: string;
  hasBrief:  boolean; // true → outlined "Regenerate", false → filled "Generate"
};

export default function RegenerateBriefButton({ meetingId, hasBrief }: Props) {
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

      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? `Error ${res.status} — check the terminal`);
        setLoading(false);
        return;
      }

      setLoading(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      setLoading(false);
    }
  }

  const label = loading
    ? "Generating…"
    : (hasBrief ? "↺ Regenerate Brief" : "Generate Brief");

  const buttonClass = hasBrief
    ? `border border-forest text-forest bg-white
       hover:bg-forest hover:text-white
       disabled:opacity-40 disabled:cursor-not-allowed
       text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-150`
    : `bg-forest hover:bg-forest/90
       disabled:bg-forest/40 disabled:cursor-not-allowed
       text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors duration-150`;

  return (
    <div className="mt-4">
      <button onClick={handleClick} disabled={loading} className={buttonClass}>
        {label}
      </button>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
    </div>
  );
}
