import { supabaseAdmin } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { decisions, signature, client_ip } = body;

    // Get quote
    const { data: quote, error: qErr } = await supabaseAdmin
      .from("quotes")
      .select("*")
      .eq("id", id)
      .single();

    if (qErr || !quote) return NextResponse.json({ error: "Quote not found" }, { status: 404 });

    // Check expiry
    if (new Date(quote.expires_at) < new Date()) {
      await supabaseAdmin.from("quotes").update({ status: "expired" }).eq("id", id);
      return NextResponse.json({ error: "Quote has expired" }, { status: 410 });
    }

    if (quote.status !== "pending") {
      return NextResponse.json({ error: `Quote is already ${quote.status}` }, { status: 400 });
    }

    // Update line item decisions
    for (const [itemId, decision] of Object.entries(decisions)) {
      await supabaseAdmin
        .from("line_items")
        .update({ client_decision: decision })
        .eq("id", itemId);
    }

    // Determine overall status
    const allDeclined = Object.values(decisions).every((d) => d === "declined");
    const status = allDeclined ? "declined" : "accepted";

    // Update quote
    await supabaseAdmin
      .from("quotes")
      .update({
        status,
        accepted_at: new Date().toISOString(),
        client_signature: signature,
        client_ip: client_ip || req.headers.get("x-forwarded-for") || "unknown",
      })
      .eq("id", id);

    return NextResponse.json({ success: true, status });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to accept quote" }, { status: 500 });
  }
}
