import { NextResponse } from "next/server";
import { ApiError, audit, readJson, withOrg } from "@/lib/api";
import { WRITERS } from "@/lib/auth";
import { quoteSchema } from "@/lib/validation";

export const POST = (req: Request) =>
  withOrg(WRITERS, async (ctx) => {
    const { supabase, orgId, userId } = ctx;
    const body = await readJson(req, quoteSchema);

    const { data: customer } = await supabase
      .from("customers")
      .select("id")
      .eq("id", body.customerId)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!customer) throw new ApiError(404, "Customer not found");

    const total = body.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
    const { data: quote, error } = await supabase
      .from("quotes")
      .insert({
        organization_id: orgId,
        customer_id: customer.id,
        title: body.title,
        notes: body.notes || null,
        subtotal_cents: total,
        total_cents: total,
        created_by: userId,
      })
      .select("id")
      .single();
    if (error) throw error;

    const items = body.items.map((item) => ({
      quote_id: quote.id,
      organization_id: orgId,
      service_id: item.serviceId ?? null,
      description: item.description,
      quantity: item.quantity,
      unit_price_cents: item.unitPriceCents,
      line_total_cents: item.quantity * item.unitPriceCents,
    }));
    const saved = await supabase.from("quote_items").insert(items);
    if (saved.error) {
      await supabase.from("quotes").delete().eq("id", quote.id); // never leave a quote without its items
      throw saved.error;
    }

    const version = await supabase.from("quote_versions").insert({
      quote_id: quote.id,
      organization_id: orgId,
      version: 1,
      snapshot: { title: body.title, notes: body.notes || null, items, totalCents: total },
      created_by: userId,
    });
    if (version.error) console.error("quote_version_failed", quote.id, version.error.message);

    await audit(ctx, "quote.created", "quote", quote.id, { totalCents: total });
    return NextResponse.json({ id: quote.id }, { status: 201 });
  });
