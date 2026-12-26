import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemsTable, type LineItem } from "@/components/items-table";
import { createClient } from "@/lib/supabase/server";

// Private links should never show up in search results.
export const metadata: Metadata = { title: "Your estimate", robots: { index: false, follow: false } };

type PublicQuoteRow = { title: string; customer_name: string; notes: string | null; total_cents: number; items: LineItem[] };

export default async function PublicQuote({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[0-9a-f]{64}$/.test(token)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_quote", { p_token: token });
  if (error) throw error;
  const quote = (data as PublicQuoteRow[] | null)?.[0];
  if (!quote) notFound();

  return (
    <main className="page container">
      <div className="card public">
        <div className="eyebrow">Estimate</div>
        <h1>{quote.title}</h1>
        <p className="muted">Prepared for {quote.customer_name}</p>
        {quote.notes && <p className="muted prewrap">{quote.notes}</p>}
        <ItemsTable items={quote.items} totalCents={quote.total_cents} />
        <p className="muted small">This link expires and can be turned off by the business.</p>
      </div>
    </main>
  );
}
