import { NextResponse } from "next/server";
import { audit, readJson, withOrg } from "@/lib/api";
import { WRITERS } from "@/lib/auth";
import { serviceSchema } from "@/lib/validation";

export const POST = (req: Request) =>
  withOrg(WRITERS, async (ctx) => {
    const body = await readJson(req, serviceSchema);
    const { data, error } = await ctx.supabase
      .from("services")
      .insert({
        organization_id: ctx.orgId,
        name: body.name,
        description: body.description || null,
        price_cents: body.priceCents,
        created_by: ctx.userId,
      })
      .select("id")
      .single();
    if (error) throw error;

    await audit(ctx, "service.created", "service", data.id);
    return NextResponse.json({ id: data.id }, { status: 201 });
  });
