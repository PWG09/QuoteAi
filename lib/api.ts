import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, type Role } from "@/lib/auth";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;
type Context = { supabase: Session["supabase"]; userId: string; orgId: string };

/** Runs an API handler for a signed-in member with an allowed role and turns failures into safe JSON errors. */
export async function withOrg(roles: Role[] | null, run: (ctx: Context) => Promise<Response>) {
  try {
    const session = await getSession();
    if (!session) throw new ApiError(401, "Unauthorized");
    if (!session.org || (roles && !roles.includes(session.org.role))) throw new ApiError(403, "Forbidden");
    return await run({ supabase: session.supabase, userId: session.user.id, orgId: session.org.id });
  } catch (error) {
    if (error instanceof ApiError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof z.ZodError) return NextResponse.json({ error: "Check the form and try again." }, { status: 400 });
    console.error("api_error", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

export async function readJson<T extends z.ZodType>(req: Request, schema: T): Promise<z.output<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "Invalid request");
  }
  return schema.parse(body);
}

/** Route ids come from the URL, so check them before they reach the database. */
export async function readId(params: Promise<{ id: string }>) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) throw new ApiError(404, "Quote not found");
  return id;
}

/** Audit entries must never break the action they describe, but a failure should be visible in the logs. */
export async function audit(
  { supabase, userId, orgId }: Context,
  action: string,
  resourceType: string,
  resourceId: string,
  metadata: Record<string, unknown> = {},
) {
  const { error } = await supabase.from("audit_logs").insert({
    organization_id: orgId,
    user_id: userId,
    action,
    resource_type: resourceType,
    resource_id: resourceId,
    metadata,
  });
  if (error) console.error("audit_failed", action, error.message);
}
