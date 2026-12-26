import Link from "next/link";
import { requireOrg } from "@/lib/auth";
import { money } from "@/lib/money";

export default async function Services() {
  const { supabase, org } = await requireOrg();
  const { data, error } = await supabase
    .from("services")
    .select("id, name, description, price_cents, active")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;

  return (
    <>
      <div className="pagehead">
        <div><div className="eyebrow">Catalog</div><h1>Services</h1></div>
        <Link className="btn primary" href="/services/new">New service</Link>
      </div>
      <div className="card tablewrap">
        <table className="table">
          <thead><tr><th>Service</th><th>Description</th><th>Price</th><th>Status</th></tr></thead>
          <tbody>
            {data.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.description || "—"}</td>
                <td>{money(s.price_cents)}</td>
                <td><span className="status">{s.active ? "Active" : "Inactive"}</span></td>
              </tr>
            ))}
            {!data.length && <tr><td colSpan={4} className="muted">No services yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
