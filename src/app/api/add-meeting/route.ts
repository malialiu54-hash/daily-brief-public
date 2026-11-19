import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();

  // Log the raw request body
  const body = await req.json();
  console.log("📤 [add-meeting] Request body:", body);

  // Check who is logged in (server-side, reads auth cookies)
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  console.log("🔐 [add-meeting] Auth check:", {
    userId:    user?.id    ?? "NO USER — not logged in",
    email:     user?.email ?? "none",
    authError: authError?.message ?? "none",
  });

  if (!user) {
    console.error("❌ [add-meeting] Aborting — no authenticated user");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    console.error("❌ [add-meeting] Aborting — user is not admin");
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const payload = {
    title:          body.title,
    company_name:   body.company_name,
    meeting_date:   body.meeting_date,
    created_by:     user.id,
    objective:      body.objective      ?? null,
    relationship:   body.relationship   ?? null,
    attendee_names: body.attendee_names ?? null,
    claude_notes:   body.claude_notes   ?? null,
  };
  console.log("📋 [add-meeting] Inserting payload:", payload);

  const { data, error: insertError } = await supabase
    .from("meetings")
    .insert(payload)
    .select()
    .single();

  if (insertError) {
    console.error("❌ [add-meeting] Supabase insert error:", {
      message: insertError.message,
      code:    insertError.code,
      details: insertError.details,
      hint:    insertError.hint,
    });
    return NextResponse.json(
      { error: insertError.message, code: insertError.code, hint: insertError.hint },
      { status: 500 }
    );
  }

  console.log("✅ [add-meeting] Success:", data);
  return NextResponse.json({ success: true, meeting: data });
}
