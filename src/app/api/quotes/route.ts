import { supabaseAdmin } from "@/lib/supabase-server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { business_name, business_email, client_name, client_email, client_phone, title, description, expires_hours, line_items } = body;

    // Create or get business
    let { data: business } = await supabaseAdmin
      .from("businesses")
      .select("id")
      .eq("email", business_email)
      .single();

    if (!business) {
      const { data: newBiz, error: bizErr } = await supabaseAdmin
        .from("businesses")
        .insert({ name: business_name, email: business_email })
        .select("id")
        .single();
      if (bizErr) throw bizErr;
      business = newBiz;
    }

    // Create quote
    const expiresAt = new Date(Date.now() + (expires_hours || 72) * 3600000).toISOString();
    const { data: quote, error: quoteErr } = await supabaseAdmin
      .from("quotes")
      .insert({
        business_id: business!.id,
        client_name,
        client_email,
        client_phone,
        title,
        description,
        expires_at: expiresAt,
      })
      .select("*")
      .single();

    if (quoteErr) throw quoteErr;

    // Create line items
    if (line_items && line_items.length > 0) {
      const items = line_items.map((item: { description: string; quantity: number; unit_price: number; unit: string }, i: number) => ({
        quote_id: quote!.id,
        description: item.description,
        quantity: item.quantity || 1,
        unit_price: item.unit_price,
        unit: item.unit || "each",
        sort_order: i,
      }));

      const { error: itemsErr } = await supabaseAdmin.from("line_items").insert(items);
      if (itemsErr) throw itemsErr;
    }

    return NextResponse.json({ success: true, quote });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create quote" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

  const { data: business } = await supabaseAdmin
    .from("businesses")
    .select("id")
    .eq("email", email)
    .single();

  if (!business) return NextResponse.json({ quotes: [] });

  const { data: quotes } = await supabaseAdmin
    .from("quotes")
    .select("*, line_items(*)")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ quotes: quotes || [] });
}
