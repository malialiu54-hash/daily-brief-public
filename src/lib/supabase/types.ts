// ─── Supabase Type Definitions ────────────────────────────────────
// These types mirror the database tables. They give TypeScript
// full awareness of what data looks like — so errors show up
// in your editor before they reach production.

// ─── User Roles ───────────────────────────────────────────────────
// v1: only Admin is active. Team Member and Guest are scaffolded
// for future use but not yet wired up to any access control.
export type UserRole = "admin" | "team_member" | "guest";

// ─── Profile ──────────────────────────────────────────────────────
// Extends Supabase's built-in auth.users table with app-specific fields.
export type Profile = {
  id: string;           // matches auth.users.id (UUID)
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;   // ISO timestamp
};

// ─── Meeting ──────────────────────────────────────────────────────
export type Meeting = {
  id: string;           // UUID
  title: string;
  company_name: string;
  meeting_date: string; // ISO timestamp
  status: "upcoming" | "in_progress" | "completed";
  brief_data: Record<string, unknown> | null;   // pre-meeting brief (JSON)
  transcript: string | null;                    // raw transcript text
  memo_data: Record<string, unknown> | null;    // post-meeting memo (JSON)
  created_by: string;   // references profiles.id
  created_at: string;
};

// ─── Meeting Note ─────────────────────────────────────────────────
export type MeetingNote = {
  id: string;
  meeting_id: string;   // references meetings.id
  author_id: string;    // references profiles.id
  content: string;
  created_at: string;
};
