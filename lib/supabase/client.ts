import { createBrowserClient } from "@supabase/ssr";

export const createClient = () =>
  createBrowserClient(process.env.SUPABASE_PUBLIC_URL!, process.env.SUPABASE_PUBLIC_KEY!);
