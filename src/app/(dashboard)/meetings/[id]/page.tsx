import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import PageLayout from "@/components/ui/PageLayout";
import Accordion from "@/components/ui/Accordion";
import LocalDate from "@/components/ui/LocalDate";
import RegenerateBriefButton from "@/components/meetings/RegenerateBriefButton";
import MeetingNotesPanel from "@/components/meetings/MeetingNotesPanel";
import RecordingPanel from "@/components/meetings/RecordingPanel";
import FollowUpPanel from "@/components/meetings/FollowUpPanel";

// Always render at request-time so cookies() always has a live session
export const dynamic = "force-dynamic";

// ─── Types ────────────────────────────────────────────────────────
type BriefData = {
  company_overview?: string;
  talking_points?:   string[];
  key_people?:       { name: string; title: string; hook: string }[];
};

type MemoData = {
  executive_summary?: string;
  key_decisions?:     string[];
  action_items?:      { item: string; owner: string; due_date: string }[];
  open_questions?:    string[];
  next_steps?:        string[];
};

type FollowUpData = {
  email_subject:  string;
  email_body:     string;
  internal_recap: string;
};

// ─── Status badge ─────────────────────────────────────────────────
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
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}


// ─── Page ─────────────────────────────────────────────────────────
type Props = { params: { id: string } };

export default async function MeetingPage({ params }: Props) {
  const { id } = params;
  console.log(`[meeting/${id}] Loading page`);

  const supabase = createClient();

  // Fetch the meeting — capture error so we can log it
  const { data: meeting, error: meetingError } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", id)
    .single();

  if (meetingError) {
    console.error(`[meeting/${id}] Supabase error:`, {
      message: meetingError.message,
      code:    meetingError.code,
      details: meetingError.details,
      hint:    meetingError.hint,
    });
  }

  if (!meeting) {
    console.log(`[meeting/${id}] Not found — returning 404`);
    notFound();
  }

  const brief    = meeting.brief_data    as BriefData    | null;
  const memo     = meeting.memo_data     as MemoData     | null;
  const followup = meeting.followup_data as FollowUpData | null;

  console.log(`[meeting/${id}] Rendering: date=${meeting.meeting_date}`);

  return (
    <PageLayout backHref="/" backLabel="Dashboard">
      <main className="px-6 py-10 max-w-2xl mx-auto">

        {/* Meeting hero */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <StatusBadge meetingDate={meeting.meeting_date} />
            <span className="text-slate text-xs">
              <LocalDate dateStr={meeting.meeting_date} />
            </span>
          </div>
          <div className="w-10 h-[3px] bg-lime mb-4" />
          <h1 className="font-heading text-3xl font-bold text-ink tracking-tight leading-tight mb-1">
            {meeting.company_name}
          </h1>
          <p className="text-slate text-base">{meeting.title}</p>
          <RegenerateBriefButton meetingId={id} hasBrief={!!brief} />
        </div>

        {/* Accordion sections */}
        <div className="border-t border-lime/30">

          <Accordion title="Company Overview">
            {brief?.company_overview
              ? <p>{brief.company_overview}</p>
              : <p className="text-slate text-sm py-2">No brief generated yet.</p>}
          </Accordion>

          <Accordion title="Key Talking Points">
            {brief?.talking_points?.length ? (
              <ul className="space-y-2">
                {brief.talking_points.map((point, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-lime mt-0.5 flex-shrink-0">▸</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-slate text-sm py-2">No brief generated yet.</p>}
          </Accordion>

          <Accordion title="Key People">
            {brief?.key_people?.length ? (
              <div className="space-y-3">
                {brief.key_people.map((person, i) => (
                  <div key={i} className="border-l-2 border-lime/40 pl-3">
                    <p className="text-ink font-semibold text-sm">{person.name}</p>
                    <p className="text-slate text-xs mt-0.5">{person.title}</p>
                    <p className="text-slate text-xs mt-1 italic">Hook: {person.hook}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate text-sm py-4">
                No key people on file for this meeting.
              </p>
            )}
          </Accordion>

          <Accordion title="Recording">
            <RecordingPanel
              meetingId={id}
              existingTranscript={meeting.transcript}
            />
          </Accordion>

          <Accordion title="Meeting Notes" defaultOpen={false}>
            <MeetingNotesPanel
              meetingId={id}
              existingTranscript={meeting.transcript}
            />
          </Accordion>

          <Accordion title="Meeting Memo" defaultOpen={false}>
            {memo ? (
              <div className="space-y-5 text-sm text-ink leading-relaxed">

                {memo.executive_summary && (
                  <div>
                    <p className="text-ink font-semibold text-xs uppercase tracking-wider mb-1.5">Executive Summary</p>
                    <p>{memo.executive_summary}</p>
                  </div>
                )}

                {memo.key_decisions?.length ? (
                  <div>
                    <p className="text-ink font-semibold text-xs uppercase tracking-wider mb-1.5">Key Decisions</p>
                    <ul className="space-y-1.5">
                      {memo.key_decisions.map((d, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-lime mt-0.5 flex-shrink-0">▸</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {memo.action_items?.length ? (
                  <div>
                    <p className="text-ink font-semibold text-xs uppercase tracking-wider mb-1.5">Action Items</p>
                    <div className="space-y-2">
                      {memo.action_items.map((a, i) => (
                        <div key={i} className="border-l-2 border-lime/40 pl-3">
                          <p className="text-ink text-sm">{a.item}</p>
                          <p className="text-slate text-xs mt-0.5">
                            {a.owner}{a.due_date && a.due_date !== "TBD" ? ` · ${a.due_date}` : a.due_date === "TBD" ? " · TBD" : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {memo.next_steps?.length ? (
                  <div>
                    <p className="text-ink font-semibold text-xs uppercase tracking-wider mb-1.5">Next Steps</p>
                    <ul className="space-y-1.5">
                      {memo.next_steps.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-lime mt-0.5 flex-shrink-0">▸</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {memo.open_questions?.length ? (
                  <div>
                    <p className="text-ink font-semibold text-xs uppercase tracking-wider mb-1.5">Open Questions</p>
                    <ul className="space-y-1.5">
                      {memo.open_questions.map((q, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-lime mt-0.5 flex-shrink-0">▸</span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

              </div>
            ) : (
              <p className="text-slate text-sm py-2">
                No memo yet. Save your meeting notes, then click Generate Memo.
              </p>
            )}
          </Accordion>

          <Accordion title="Follow-Up" defaultOpen={false}>
            <FollowUpPanel
              meetingId={id}
              hasMemo={!!memo}
              existingFollowup={followup}
            />
          </Accordion>

        </div>
      </main>
    </PageLayout>
  );
}
