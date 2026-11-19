import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

const anthropic = new Anthropic();

type MemoData = {
  executive_summary?: string;
  key_decisions?:     string[];
  action_items?:      { item: string; owner: string; due_date: string }[];
  open_questions?:    string[];
  next_steps?:        string[];
};

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { meetingId } = await req.json();
    if (!meetingId) {
      return NextResponse.json({ error: "meetingId is required" }, { status: 400 });
    }

    const { data: meeting, error: fetchError } = await supabase
      .from("meetings")
      .select("title, company_name, attendee_names, transcript, memo_data")
      .eq("id", meetingId)
      .single();

    if (fetchError || !meeting) {
      console.error("[generate-followup] Meeting fetch error:", fetchError?.message);
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    if (!meeting.memo_data) {
      return NextResponse.json(
        { error: "Generate a meeting memo before creating follow-up materials." },
        { status: 400 }
      );
    }

    const memo = meeting.memo_data as MemoData;

    const memoLines = [
      memo.executive_summary ? `Executive Summary: ${memo.executive_summary}` : "",
      memo.key_decisions?.length
        ? `Key Decisions:\n${memo.key_decisions.map((d) => `- ${d}`).join("\n")}`
        : "",
      memo.action_items?.length
        ? `Action Items:\n${memo.action_items
            .map((a) => `- ${a.item} (${a.owner}${a.due_date !== "TBD" ? `, ${a.due_date}` : ""})`)
            .join("\n")}`
        : "",
      memo.next_steps?.length
        ? `Next Steps:\n${memo.next_steps.map((s) => `- ${s}`).join("\n")}`
        : "",
      memo.open_questions?.length
        ? `Open Questions:\n${memo.open_questions.map((q) => `- ${q}`).join("\n")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    console.log(`[generate-followup] Calling Claude for: ${meeting.company_name} — ${meeting.title}`);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: `You are helping Jordan Lee, CEO of Acme Co, write post-meeting follow-up materials.

--- MEETING ---
Title: ${meeting.title}
Company: ${meeting.company_name}
${meeting.attendee_names ? `Attendees: ${meeting.attendee_names}` : ""}

--- MEMO ---
${memoLines}
${meeting.transcript?.trim() ? `\n--- MEETING NOTES ---\n${meeting.transcript.trim()}` : ""}
--- END ---

Generate two outputs:

1. A professional follow-up email from Jordan to the attendees. Reference specific decisions and next steps from the memo — be concrete, not generic. Keep it to 3–4 short paragraphs. Warm but executive in tone. Do not use filler phrases like "I hope this email finds you well" or "As per our discussion."

2. A private internal recap for Jordan only — never to be sent. 3–5 sentences flagging anything worth remembering or watching: relationship dynamics, unresolved tensions, open questions the other party may follow up on, or strategic reads on where this relationship is headed.

Respond ONLY with a valid JSON object (no markdown, no explanation):
{
  "email_subject": "...",
  "email_body": "...",
  "internal_recap": "..."
}`,
        },
      ],
    });

    const rawText =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";
    console.log("[generate-followup] Claude responded:", rawText.slice(0, 400));

    let followupData: { email_subject: string; email_body: string; internal_recap: string };

    try {
      const cleaned = rawText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();
      followupData = JSON.parse(cleaned);
    } catch {
      console.error("[generate-followup] JSON parse failed. Raw:", rawText);
      return NextResponse.json(
        { error: "Claude returned unexpected format — check terminal" },
        { status: 500 }
      );
    }

    const { error: updateError } = await supabase
      .from("meetings")
      .update({ followup_data: followupData })
      .eq("id", meetingId);

    if (updateError) {
      console.error("[generate-followup] Supabase update error:", updateError.message);
      return NextResponse.json({ error: "Failed to save follow-up to database" }, { status: 500 });
    }

    console.log("[generate-followup] ✅ Follow-up saved");
    return NextResponse.json({ success: true, followupData });

  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[generate-followup] ❌ Unhandled error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
