import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

const anthropic = new Anthropic();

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
      .select("title, company_name, meeting_date, transcript")
      .eq("id", meetingId)
      .single();

    if (fetchError || !meeting) {
      console.error("[generate-memo] Meeting fetch error:", fetchError?.message);
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    if (!meeting.transcript?.trim()) {
      return NextResponse.json(
        { error: "No notes found — save your meeting notes before generating a memo." },
        { status: 400 }
      );
    }

    console.log(`[generate-memo] Calling Claude for: ${meeting.company_name} — ${meeting.title}`);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: `You are writing a post-meeting memo for Jordan Lee, CEO of Acme Co. She needs a crisp, executive-level debrief she can act on immediately. Be specific and direct — extract real commitments, decisions, and questions from the notes. Do not invent anything not present in the notes.

--- MEETING ---
Company: ${meeting.company_name}
Title: ${meeting.title}
Date: ${meeting.meeting_date}

--- NOTES / TRANSCRIPT ---
${meeting.transcript.trim()}
--- END ---

Respond ONLY with a valid JSON object in this exact format (no markdown, no explanation):
{
  "executive_summary": "2-3 sentences — what happened and the overall outcome",
  "key_decisions": ["decision 1", "decision 2"],
  "action_items": [
    { "item": "specific action", "owner": "person responsible or 'Jordan'", "due_date": "date or 'TBD'" }
  ],
  "open_questions": ["question 1", "question 2"],
  "next_steps": ["step 1", "step 2"]
}`,
        },
      ],
    });

    const rawText = message.content[0].type === "text" ? message.content[0].text.trim() : "";
    console.log("[generate-memo] Claude responded:", rawText.slice(0, 400));

    let memoData: {
      executive_summary: string;
      key_decisions: string[];
      action_items: { item: string; owner: string; due_date: string }[];
      open_questions: string[];
      next_steps: string[];
    };

    try {
      const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      memoData = JSON.parse(cleaned);
    } catch {
      console.error("[generate-memo] JSON parse failed. Raw text was:", rawText);
      return NextResponse.json({ error: "Claude returned unexpected format — check terminal" }, { status: 500 });
    }

    const { error: updateError } = await supabase
      .from("meetings")
      .update({ memo_data: memoData })
      .eq("id", meetingId);

    if (updateError) {
      console.error("[generate-memo] Supabase update error:", updateError.message);
      return NextResponse.json({ error: "Failed to save memo to database" }, { status: 500 });
    }

    console.log("[generate-memo] ✅ Memo saved successfully");
    return NextResponse.json({ success: true, memoData });

  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[generate-memo] ❌ Unhandled error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
