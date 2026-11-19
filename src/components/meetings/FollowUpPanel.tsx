"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type FollowUpData = {
  email_subject:   string;
  email_body:      string;
  internal_recap:  string;
};

type Props = {
  meetingId:        string;
  hasMemo:          boolean;
  existingFollowup: FollowUpData | null;
};

export default function FollowUpPanel({ meetingId, hasMemo, existingFollowup }: Props) {
  const router = useRouter();

  const [generating, setGenerating] = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [copied,     setCopied]     = useState(false);

  async function handleGenerate() {
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-followup", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ meetingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to generate follow-up");
        setGenerating(false);
        return;
      }
    } catch {
      setError("Server error — check the terminal for details");
      setGenerating(false);
      return;
    }

    setGenerating(false);
    router.refresh();
  }

  async function handleCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available — silent fail
    }
  }

  // Memo doesn't exist yet — block the button and explain why
  if (!hasMemo) {
    return (
      <div className="space-y-3">
        <p className="text-slate text-sm">
          Generate a meeting memo first, then follow-up materials will be available.
        </p>
        <button
          disabled
          className="border border-gray-200 text-slate text-xs font-semibold
                     px-3 py-1.5 rounded-lg opacity-50 cursor-not-allowed"
        >
          Generate Follow-Up
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">

      {/* Generate / Regenerate button */}
      <div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className={
            existingFollowup
              ? `border border-forest text-forest bg-white hover:bg-forest hover:text-white
                 disabled:opacity-40 disabled:cursor-not-allowed
                 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors`
              : `bg-forest hover:bg-forest/90 disabled:bg-forest/40 disabled:cursor-not-allowed
                 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors`
          }
        >
          {generating ? "Generating…" : existingFollowup ? "↺ Regenerate" : "Generate Follow-Up"}
        </button>
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      </div>

      {/* Display */}
      {existingFollowup && (
        <div className="space-y-5">

          {/* Email draft */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-ink font-semibold text-xs uppercase tracking-wider">
                Email Draft
              </p>
              <button
                onClick={() =>
                  handleCopy(
                    `Subject: ${existingFollowup.email_subject}\n\n${existingFollowup.email_body}`
                  )
                }
                className="text-forest text-xs font-semibold hover:text-forest/70 transition-colors"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <div className="bg-gray-50 rounded-lg px-4 py-3 space-y-2">
              <p className="text-ink text-xs font-semibold border-b border-gray-200 pb-2">
                Subject: {existingFollowup.email_subject}
              </p>
              <p className="text-ink text-xs leading-relaxed whitespace-pre-wrap">
                {existingFollowup.email_body}
              </p>
            </div>
          </div>

          {/* Internal recap — visually distinct, never-send signal */}
          <div>
            <p className="text-ink font-semibold text-xs uppercase tracking-wider mb-2">
              Internal Recap{" "}
              <span className="normal-case font-normal text-slate ml-1">
                — private, don&apos;t send
              </span>
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <p className="text-ink text-xs leading-relaxed">
                {existingFollowup.internal_recap}
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
