import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role = "owner" | "admin" | "manager" | "member" | "viewer";

/** Everyone except viewers. The database policies enforce the same rule. */
export const WRITERS: Role[] = ["owner", "admin", "manager", "member"];

/** Signed-in user plus their active organization, looked up once per request. */
export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at")
    .limit(1)
    .maybeSingle<{ organization_id: string; role: Role; organizations: { name: string } | null }>();

  return {
    supabase,
    user,
    org: data ? { id: data.organization_id, role: data.role, name: data.organizations?.name ?? "QuoteAI" } : null,
  };
});

/** For pages: sends signed-out visitors to the login page. */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** For pages that need a workspace. Settings explains what to do when there is none. */
export async function requireOrg() {
  const { supabase, org } = await requireSession();
  if (!org) redirect("/settings");
  return { supabase, org };
}
