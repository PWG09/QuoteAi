import Link from "next/link";
import { requireOrg } from "@/lib/auth";
import { money } from "@/lib/money";

type Row = { id: string; title: string; status: string; total_cents: number; customers: { name: string } | null };

export default async function Quotes() {
  const { supabase, org } = await requireOrg();
  const { data, error } = await supabase
    .from("quotes")
    .select("id, title, status, total_cents, customers(name)")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false })
    .limit(200)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw error;

  return (
    <>
      <div className="pagehead">
        <div><div className="eyebrow">Estimates</div><h1>Quotes</h1></div>
        <Link className="btn primary" href="/quotes/new">New quote</Link>
      </div>
      <div className="card tablewrap">
        <table className="table">
          <thead><tr><th>Quote</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead>
          <tbody>
            {data.map((q) => (
              <tr key={q.id}>
                <td><Link className="link" href={`/quotes/${q.id}`}>{q.title}</Link></td>
                <td>{q.customers?.name ?? "—"}</td>
                <td><span className="status">{q.status}</span></td>
                <td>{money(q.total_cents)}</td>
              </tr>
            ))}
            {!data.length && <tr><td colSpan={4} className="muted">No quotes yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
