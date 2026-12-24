import Link from "next/link";
import { requireOrg } from "@/lib/auth";
import { QuoteBuilder } from "./quote-builder";

export default async function NewQuote() {
  const { supabase, org } = await requireOrg();
  const [customers, services] = await Promise.all([
    supabase.from("customers").select("id, name").eq("organization_id", org.id).order("name"),
    supabase.from("services").select("id, name, price_cents").eq("organization_id", org.id).eq("active", true).order("name"),
  ]);
  if (customers.error) throw customers.error;
  if (services.error) throw services.error;

  return (
    <>
      <Link href="/quotes" className="muted small">← Quotes</Link>
      <div className="pagehead mt">
        <div><div className="eyebrow">Quote builder</div><h1>Create quote</h1></div>
      </div>
      {customers.data.length ? (
        <QuoteBuilder customers={customers.data} services={services.data} />
      ) : (
        <div className="card">
          <p className="muted">Add a customer before creating your first quote.</p>
          <Link className="btn primary" href="/customers/new">New customer</Link>
        </div>
      )}
    </>
  );
}
