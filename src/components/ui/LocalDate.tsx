"use client";

// ─── LocalDate ────────────────────────────────────────────────────
// Formats a UTC date string using the browser's local timezone.
// Must be a Client Component — the server doesn't know the user's
// timezone, so formatting has to happen in the browser.
//
// Usage:
//   <LocalDate dateStr={meeting.meeting_date} />
//   → "Thursday, May 15 · 10:00 AM" (in the user's local timezone)

type Props = {
  dateStr: string; // ISO timestamp from Supabase, e.g. "2026-05-15T17:00:00Z"
};

export default function LocalDate({ dateStr }: Props) {
  const date = new Date(dateStr);

  // Omitting timeZone lets Intl auto-detect the browser's local timezone
  const day = date.toLocaleDateString("en-US", {
    weekday: "long",
    month:   "long",
    day:     "numeric",
  });

  const time = date.toLocaleTimeString("en-US", {
    hour:   "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return <>{day} · {time}</>;
}
