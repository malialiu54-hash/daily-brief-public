"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { meetingId: string };

export default function DeleteMeetingButton({ meetingId }: Props) {
  const router  = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this meeting? This cannot be undone.")) {
      return;
    }

    setLoading(true);

    const res = await fetch("/api/delete-meeting", {
      method:  "DELETE",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ meetingId }),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      alert(`Failed to delete: ${json.error ?? "Unknown error"}`);
      setLoading(false);
      return;
    }

    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="border border-red-400 text-red-500 bg-white
                 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed
                 text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors"
    >
      {loading ? "Deleting…" : "Delete"}
    </button>
  );
}
