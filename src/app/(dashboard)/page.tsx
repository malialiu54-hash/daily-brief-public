// ─── Dashboard Home ───────────────────────────────────────────────
// Jordan's main view: upcoming meetings list.
// Async Server Component — fetches meetings from Supabase before render.

import { createClient } from "@/lib/supabase/server";
import PageLayout from "@/components/ui/PageLayout";
import LocalDate from "@/components/ui/LocalDate";

function formatToday() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month:   "long",
    day:     "numeric",
    year:    "numeric",
  });
}

export default async function DashboardPage() {
  const supabase = createClient();

  const now = new Date().toISOString();

  const { data: upcoming, error: upcomingError } = await supabase
    .from("meetings")
    .select("id, title, company_name, meeting_date")
    .gte("meeting_date", now)
    .order("meeting_date", { ascending: true });

  const { data: past, error: pastError } = await supabase
    .from("meetings")
    .select("id, title, company_name, meeting_date")
    .lt("meeting_date", now)
    .order("meeting_date", { ascending: false })
    .limit(5);

  if (upcomingError) console.error("Failed to fetch upcoming meetings:", upcomingError.message);
  if (pastError)     console.error("Failed to fetch past meetings:", pastError.message);

  const upcomingMeetings = upcoming ?? [];
  const pastMeetings     = past     ?? [];

  return (
    // No backHref → nav shows the lime avatar circle
    <PageLayout>
      <main className="px-6 py-10 max-w-2xl mx-auto">

        {/* Heading */}
        <div className="mb-8">
          <div className="w-10 h-[3px] bg-lime mb-4" />
          <h1 className="font-heading text-2xl font-bold text-ink tracking-tight">
            Upcoming Meetings
          </h1>
          <p className="text-slate text-sm mt-1">{formatToday()}</p>
        </div>

        {/* Upcoming meeting cards */}
        {upcomingMeetings.length > 0 ? (
          <div className="space-y-4">
            {upcomingMeetings.map((meeting) => (
              <a
                key={meeting.id}
                href={`/meetings/${meeting.id}`}
                className="block bg-white border border-transparent rounded-xl p-5 shadow-sm
                           hover:border-lime hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-slate text-xs">
                    <LocalDate dateStr={meeting.meeting_date} />
                  </span>
                  <span className="border border-lime text-lime bg-transparent text-xs font-semibold px-2.5 py-1 rounded-full">
                    Upcoming
                  </span>
                </div>
                <h2 className="text-ink font-semibold text-base mb-0.5">
                  {meeting.title}
                </h2>
                <p className="text-slate text-sm">{meeting.company_name}</p>
                <div className="mt-4 flex items-center gap-1 text-forest text-xs font-semibold">
                  <span>View brief</span>
                  <span>→</span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <div className="w-10 h-[3px] bg-lime mb-6 mx-auto" />
            <p className="text-ink font-semibold text-base mb-2">
              No upcoming meetings
            </p>
            <p className="text-slate text-sm">
              Add a meeting in the admin panel to get started
            </p>
          </div>
        )}

        {/* Past meetings */}
        {pastMeetings.length > 0 && (
          <div className="mt-12">
            <p className="text-xs font-semibold text-slate uppercase tracking-widest mb-4">
              Recent
            </p>
            <div className="space-y-3">
              {pastMeetings.map((meeting) => (
                <a
                  key={meeting.id}
                  href={`/meetings/${meeting.id}`}
                  className="block bg-white border border-transparent rounded-xl p-4 shadow-sm
                             hover:border-lime/50 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="text-ink font-semibold text-sm">{meeting.title}</h2>
                    <span className="bg-forest text-white text-xs font-semibold px-2.5 py-0.5 rounded-full ml-3 flex-shrink-0">
                      Completed
                    </span>
                  </div>
                  <p className="text-slate text-xs">{meeting.company_name} · <LocalDate dateStr={meeting.meeting_date} /></p>
                </a>
              ))}
            </div>
          </div>
        )}

      </main>
    </PageLayout>
  );
}
