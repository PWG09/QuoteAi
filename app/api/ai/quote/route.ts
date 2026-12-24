import { NextResponse } from "next/server";
import { aiProvider, generateQuoteSuggestion } from "@/lib/ai";
import { ApiError, readJson, withOrg } from "@/lib/api";
import { WRITERS } from "@/lib/auth";
import { aiInputSchema } from "@/lib/validation";

export const maxDuration = 45;
const HOURLY_LIMIT = 30; // per organization, keeps AI costs bounded

export const POST = (req: Request) =>
  withOrg(WRITERS, async ({ supabase, orgId, userId }) => {
    const { input } = await readJson(req, aiInputSchema);

    const { count, error } = await supabase
      .from("ai_generations")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
    if (error) throw error;
    if ((count ?? 0) >= HOURLY_LIMIT) throw new ApiError(429, "Hourly AI limit reached. Please try again later.");

    const draft = await generateQuoteSuggestion(input);
    const log = await supabase
      .from("ai_generations")
      .insert({ organization_id: orgId, user_id: userId, input, output: draft, provider: aiProvider });
    if (log.error) throw log.error; // the limit above depends on this record

    return NextResponse.json(draft);
  });
