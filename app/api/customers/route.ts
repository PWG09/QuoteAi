import { NextResponse } from "next/server";
import { audit, readJson, withOrg } from "@/lib/api";
import { WRITERS } from "@/lib/auth";
import { customerSchema } from "@/lib/validation";

export const POST = (req: Request) =>
  withOrg(WRITERS, async (ctx) => {
    const body = await readJson(req, customerSchema);
    const { data, error } = await ctx.supabase
      .from("customers")
      .insert({
        organization_id: ctx.orgId,
        name: body.name,
        email: body.email || null,
        phone: body.phone || null,
        created_by: ctx.userId,
      })
      .select("id")
      .single();
    if (error) throw error;

    await audit(ctx, "customer.created", "customer", data.id);
    return NextResponse.json({ id: data.id }, { status: 201 });
  });
