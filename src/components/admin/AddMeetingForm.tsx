"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const RELATIONSHIP_OPTIONS = ["Prospect", "Active Client", "Partner", "Other"];

export default function AddMeetingForm() {
  const router = useRouter();

  const [title,         setTitle]         = useState("");
  const [company,       setCompany]       = useState("");
  const [date,          setDate]          = useState("");
  const [time,          setTime]          = useState("");
  const [objective,     setObjective]     = useState("");
  const [relationship,  setRelationship]  = useState("Prospect");
  const [attendeeNames, setAttendeeNames] = useState("");
  const [claudeNotes,   setClaudeNotes]   = useState("");
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState<string | null>(null);
  const [success,       setSuccess]       = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const meetingDate = new Date(`${date}T${time}:00`).toISOString();

    const res = await fetch("/api/add-meeting", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title:          title.trim(),
        company_name:   company.trim(),
        meeting_date:   meetingDate,
        objective:      objective.trim()     || null,
        relationship:   relationship         || null,
        attendee_names: attendeeNames.trim() || null,
        claude_notes:   claudeNotes.trim()   || null,
      }),
    });

    const json = await res.json();

    if (!res.ok) {
      setError(`Error ${json.code ?? res.status}: ${json.error ?? "Unknown error"}${json.hint ? ` — ${json.hint}` : ""}`);
      setLoading(false);
      return;
    }

    // Reset all fields
    setTitle(""); setCompany(""); setDate(""); setTime("");
    setObjective(""); setRelationship("Prospect");
    setAttendeeNames(""); setClaudeNotes("");
    setSuccess(true);
    setLoading(false);
    router.refresh();
  }

  const inputClass = `
    w-full px-0 py-3 bg-transparent border-0 border-b border-gray-200
    text-ink text-sm placeholder:text-slate/40
    focus:outline-none focus:border-ink transition-colors
  `;

  const textareaClass = `
    w-full px-0 py-3 bg-transparent border-0 border-b border-gray-200
    text-ink text-sm placeholder:text-slate/40
    focus:outline-none focus:border-ink transition-colors
    resize-none min-h-[72px]
  `;

  const labelClass = `
    block text-xs font-semibold text-ink uppercase tracking-widest mb-2
  `;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 py-2">

      {/* Title */}
      <div>
        <label className={labelClass}>Meeting Title</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Partnership Discussion"
          className={inputClass}
        />
      </div>

      {/* Company */}
      <div>
        <label className={labelClass}>Company Name</label>
        <input
          type="text"
          required
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="e.g. Meridian Ventures"
          className={inputClass}
        />
      </div>

      {/* Date + Time */}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Date</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Time</label>
          <input
            type="time"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Relationship */}
      <div>
        <label className={labelClass}>Our Relationship</label>
        <select
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
          className={`${inputClass} appearance-none cursor-pointer`}
        >
          {RELATIONSHIP_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      {/* Meeting Objective */}
      <div>
        <label className={labelClass}>Meeting Objective</label>
        <textarea
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
          placeholder="What is the goal of this meeting?"
          className={textareaClass}
        />
      </div>

      {/* Key Attendees */}
      <div>
        <label className={labelClass}>Key Attendees</label>
        <input
          type="text"
          value={attendeeNames}
          onChange={(e) => setAttendeeNames(e.target.value)}
          placeholder="e.g. Jane Smith (CEO), John Doe (VP Sales)"
          className={inputClass}
        />
      </div>

      {/* Notes for Claude */}
      <div>
        <label className={labelClass}>Notes for Claude</label>
        <textarea
          value={claudeNotes}
          onChange={(e) => setClaudeNotes(e.target.value)}
          placeholder="Anything specific Claude should know — recent news, shared history, sensitivities…"
          className={textareaClass}
        />
      </div>

      {error && <p className="text-red-500 text-xs">{error}</p>}

      {success && (
        <p className="text-forest text-xs font-semibold">✓ Meeting added successfully</p>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-forest hover:bg-forest/90 disabled:bg-forest/40
                     text-white font-semibold text-sm tracking-wide
                     px-6 py-3 rounded-lg transition-colors
                     focus:outline-none focus:ring-2 focus:ring-forest focus:ring-offset-2"
        >
          {loading ? "Adding…" : "Add Meeting"}
        </button>
      </div>

    </form>
  );
}
