import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ItemsTable } from "@/components/items-table";
import { requireOrg } from "@/lib/auth";
import { PublicLink } from "./public-link";

type Quote = {
  id: string;
  title: string;
  status: string;
  total_cents: number;
  notes: string | null;
  customers: { name: string } | null;
  quote_items: { description: string; quantity: number; unit_price_cents: number; line_total_cents: number }[];
};

export default async function QuoteDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase, org } = await requireOrg();
  const { data: quote, error } = await supabase
    .from("quotes")
    .select("id, title, status, total_cents, notes, customers(name), quote_items(description, quantity, unit_price_cents, line_total_cents)")
    .eq("id", id)
    .eq("organization_id", org.id)
    .order("created_at", { referencedTable: "quote_items" })
    .maybeSingle<Quote>();
  if (error) throw error;
  if (!quote) notFound();

  return (
    <>
      <Link href="/quotes" className="muted small">← Quotes</Link>
      <div className="pagehead mt">
        <div>
          <div className="eyebrow">Quote</div>
          <h1>{quote.title}</h1>
          <p className="muted">{quote.customers?.name} · <span className="status">{quote.status}</span></p>
        </div>
      </div>
      {org.role !== "viewer" && <PublicLink quoteId={quote.id} canRevoke={org.role !== "member"} />}
      {quote.notes && <p className="muted prewrap">{quote.notes}</p>}
      <div className="card">
        <ItemsTable
          totalCents={quote.total_cents}
          items={quote.quote_items.map((i) => ({
            description: i.description,
            quantity: i.quantity,
            unitPriceCents: i.unit_price_cents,
            lineTotalCents: i.line_total_cents,
          }))}
        />
      </div>
    </>
  );
}
