import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { ApiError, audit, readId, withOrg } from "@/lib/api";
import { WRITERS } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };
const LINK_DAYS = 30;

export const POST = (req: Request, { params }: Params) =>
  withOrg(WRITERS, async (ctx) => {
    const id = await readId(params);
    const { supabase, orgId, userId } = ctx;
    const { data: quote } = await supabase
      .from("quotes")
      .select("id")
      .eq("id", id)
      .eq("organization_id", orgId)
      .maybeSingle();
    if (!quote) throw new ApiError(404, "Quote not found");

    // Only the hash is stored, so a database leak does not expose working links.
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + LINK_DAYS * 86_400_000).toISOString();
    const { error } = await supabase.from("public_quote_tokens").insert({
      quote_id: id,
      organization_id: orgId,
      token_hash: "\\x" + createHash("sha256").update(token).digest("hex"),
      expires_at: expiresAt,
      created_by: userId,
    });
    if (error) throw error;

    const sent = await supabase.from("quotes").update({ status: "sent" }).eq("id", id).eq("status", "draft");
    if (sent.error) console.error("quote_status_failed", id, sent.error.message);

    await audit(ctx, "quote.public_link_created", "quote", id);
    const base = process.env.APP_URL || new URL(req.url).origin;
    return NextResponse.json({ url: `${base}/q/${token}`, expiresAt });
  });

/** Turns off every active link for this quote. */
export const DELETE = (_req: Request, { params }: Params) =>
  withOrg(["owner", "admin", "manager"], async (ctx) => {
    const id = await readId(params);
    const { error } = await ctx.supabase
      .from("public_quote_tokens")
      .update({ revoked_at: new Date().toISOString() })
      .eq("quote_id", id)
      .eq("organization_id", ctx.orgId)
      .is("revoked_at", null);
    if (error) throw error;

    await audit(ctx, "quote.public_link_revoked", "quote", id);
    return NextResponse.json({ ok: true });
  });
