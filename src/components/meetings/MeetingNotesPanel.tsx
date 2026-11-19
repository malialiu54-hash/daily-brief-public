"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  meetingId:           string;
  existingTranscript?: string | null;
};

export default function MeetingNotesPanel({ meetingId, existingTranscript }: Props) {
  const supabase = createClient();

  const [notes,  setNotes]  = useState(existingTranscript ?? "");
  const [saving, setSaving] = useState(false);
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);

    const { error: saveError } = await supabase
      .from("meetings")
      .update({ transcript: notes.trim() })
      .eq("id", meetingId);

    if (saveError) {
      setError(`Failed to save: ${saveError.message}`);
      setSaving(false);
      return;
    }

    setSaving(false);
    setSaved(true);
  }

  return (
    <div className="space-y-3">

      <textarea
        value={notes}
        onChange={(e) => { setNotes(e.target.value); setSaved(false); }}
        placeholder="Type notes here — or edit your saved transcript from the Recording section above."
        rows={6}
        className="w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-lg
                   text-ink text-sm leading-relaxed resize-none
                   focus:outline-none focus:border-ink transition-colors
                   placeholder:text-slate/40"
      />

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving || !notes.trim()}
          className="bg-forest hover:bg-forest/90 disabled:bg-forest/40
                     disabled:cursor-not-allowed text-white text-xs font-semibold
                     px-4 py-1.5 rounded-lg transition-colors"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        {saved && !saving && (
          <span className="text-forest text-xs font-semibold">Saved</span>
        )}
      </div>

      {error && <p className="text-red-500 text-xs">{error}</p>}

    </div>
  );
}
