import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";

const anthropic = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();

    // Confirm the caller is logged in
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { meetingId } = await req.json();
    if (!meetingId) {
      return NextResponse.json({ error: "meetingId is required" }, { status: 400 });
    }

    // Fetch the meeting and all context fields
    const { data: meeting, error: fetchError } = await supabase
      .from("meetings")
      .select("title, company_name, objective, relationship, attendee_names, claude_notes")
      .eq("id", meetingId)
      .single();

    if (fetchError || !meeting) {
      console.error("[generate-summary] Meeting fetch error:", fetchError?.message);
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    console.log(`[generate-summary] Calling Claude for: ${meeting.company_name} — ${meeting.title}`);

    // Ask Claude to generate the brief
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: `You are preparing a pre-meeting brief for Jordan Lee, CEO of Acme Co (an AI company).

--- MEETING DETAILS ---
Title: ${meeting.title}
Company: ${meeting.company_name}
Relationship: ${meeting.relationship ?? "Not specified"}
Objective: ${meeting.objective ?? "Not specified"}
${meeting.attendee_names ? `Known attendees from ${meeting.company_name}: ${meeting.attendee_names}` : `Attendees from ${meeting.company_name}: Unknown — infer likely attendees from the meeting context`}
${meeting.claude_notes ? `Additional context from Jordan: ${meeting.claude_notes}` : ""}
--- END DETAILS ---

Using the above context, generate a concise, executive-level pre-meeting brief with three sections:

1. Company Overview — Write a single, cohesive paragraph (4–5 sentences) that opens with what ${meeting.company_name} does and their market position, then flows naturally into recent news, strategic moves, funding, product launches, or industry developments that are relevant to this meeting. Do not separate background from news — weave them together so the paragraph reads as one current, well-researched picture of the company. Be specific and factual; avoid generic filler. Tailor the emphasis to the relationship type (${meeting.relationship ?? "unknown"}) and the meeting objective.

2. Key Talking Points — exactly 4 bullet points directly tied to the meeting objective. Be specific, not generic.

3. Key People — ${meeting.attendee_names
  ? `The following people will attend from ${meeting.company_name}: ${meeting.attendee_names}.
   For each person, use your knowledge to provide: their accurate current title/role (infer from context if unsure), and one specific conversation hook grounded in their real background, career history, or public work — something that would create a genuine, personalised opening. Do not invent fictional details; if you are uncertain about someone, make a reasonable inference based on their name and company.`
  : `Generate 2–3 likely attendees from ${meeting.company_name} based on the meeting type and objective. Give each a plausible name, title, and a specific conversation hook.`
}

Respond ONLY with a valid JSON object in this exact format (no markdown, no explanation):
{
  "company_overview": "...",
  "talking_points": ["...", "...", "...", "..."],
  "key_people": [
    { "name": "...", "title": "...", "hook": "..." },
    { "name": "...", "title": "...", "hook": "..." }
  ]
}`,
        },
      ],
    });

    // Extract the text from Claude's response
    const rawText = message.content[0].type === "text" ? message.content[0].text.trim() : "";
    console.log("[generate-summary] Claude responded:", rawText.slice(0, 400));

    // Parse — strip markdown fences if Claude added them anyway
    let briefData: {
      company_overview: string;
      talking_points: string[];
      key_people: { name: string; title: string; hook: string }[];
    };
    try {
      const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
      briefData = JSON.parse(cleaned);
    } catch {
      console.error("[generate-summary] JSON parse failed. Raw text was:", rawText);
      return NextResponse.json({ error: "Claude returned unexpected format — check terminal" }, { status: 500 });
    }

    // Save the brief to the meeting row
    const { error: updateError } = await supabase
      .from("meetings")
      .update({ brief_data: briefData })
      .eq("id", meetingId);

    if (updateError) {
      console.error("[generate-summary] Supabase update error:", updateError.message);
      return NextResponse.json({ error: "Failed to save brief to database" }, { status: 500 });
    }

    console.log("[generate-summary] ✅ Brief saved successfully");
    return NextResponse.json({ success: true, briefData });

  } catch (err) {
    // Catch anything unhandled — Anthropic errors, network failures, etc.
    const message = err instanceof Error ? err.message : String(err);
    console.error("[generate-summary] ❌ Unhandled error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
