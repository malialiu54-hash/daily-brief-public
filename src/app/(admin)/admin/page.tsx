// ─── Admin Page ───────────────────────────────────────────────────
// Only accessible to Admin role (Jordan + builder).
// Server component — fetches all meetings from Supabase.
// AddMeetingForm is a client component that handles form submission.

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PageLayout from "@/components/ui/PageLayout";
import Accordion from "@/components/ui/Accordion";
import AddMeetingForm from "@/components/admin/AddMeetingForm";
import DeleteMeetingButton from "@/components/admin/DeleteMeetingButton";

function computeStatus(meetingDate: string): "upcoming" | "completed" {
  return new Date(meetingDate) > new Date() ? "upcoming" : "completed";
}

function StatusBadge({ meetingDate }: { meetingDate: string }) {
  const status = computeStatus(meetingDate);
  const styles = {
    upcoming:  "border border-lime text-lime",
    completed: "bg-forest text-white",
  };
  const labels = {
    upcoming:  "Upcoming",
    completed: "Completed",
  };
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

export default async function AdminPage() {
  const supabase = createClient();

  // Middleware guarantees only admins reach this page.
  // A bare user check here is a safety net only.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: meetings, error } = await supabase
    .from("meetings")
    .select("id, title, company_name, meeting_date")
    .order("meeting_date", { ascending: false });

  if (error) console.error("Failed to fetch meetings:", error.message);

  const allMeetings = meetings ?? [];

  return (
    // backHref → nav shows "← Dashboard" instead of avatar
    <PageLayout backHref="/" backLabel="Dashboard">
      <main className="px-6 py-10 max-w-2xl mx-auto">

        {/* Heading */}
        <div className="mb-10">
          <div className="w-10 h-[3px] bg-lime mb-4" />
          <h1 className="font-heading text-2xl font-bold text-ink tracking-tight">
            Admin
          </h1>
          <p className="text-slate text-sm mt-1">Manage meetings and content</p>
        </div>

        <div className="border-t border-lime/30">

          <Accordion title="Add New Meeting">
            <AddMeetingForm />
          </Accordion>

          <Accordion title={`All Meetings (${allMeetings.length})`} defaultOpen={true}>
            {allMeetings.length > 0 ? (
              <div className="space-y-3 pt-1">
                {allMeetings.map((meeting) => (
                  <div
                    key={meeting.id}
                    className="flex items-start justify-between gap-4 py-3 border-b border-gray-50 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="text-ink font-semibold text-sm truncate">
                        {meeting.title}
                      </p>
                      <p className="text-slate text-xs mt-0.5">{meeting.company_name}</p>
                      <p className="text-slate text-xs mt-0.5">
                        {new Date(meeting.meeting_date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month:   "short",
                          day:     "numeric",
                          year:    "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <StatusBadge meetingDate={meeting.meeting_date} />
                      <a
                        href={`/meetings/${meeting.id}`}
                        className="text-forest text-xs font-semibold hover:underline"
                      >
                        View →
                      </a>
                      <DeleteMeetingButton meetingId={meeting.id} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate text-sm py-2">
                No meetings yet. Add one above.
              </p>
            )}
          </Accordion>

        </div>
      </main>
    </PageLayout>
  );
}
