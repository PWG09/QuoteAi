import Link from "next/link";
import { requireOrg } from "@/lib/auth";

export default async function Customers() {
  const { supabase, org } = await requireOrg();
  const { data, error } = await supabase
    .from("customers")
    .select("id, name, email, phone, created_at")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;

  return (
    <>
      <div className="pagehead">
        <div><div className="eyebrow">CRM</div><h1>Customers</h1></div>
        <Link className="btn primary" href="/customers/new">New customer</Link>
      </div>
      <div className="card tablewrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Created</th></tr></thead>
          <tbody>
            {data.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email || "—"}</td>
                <td>{c.phone || "—"}</td>
                <td>{new Date(c.created_at).toLocaleDateString("en-US")}</td>
              </tr>
            ))}
            {!data.length && <tr><td colSpan={4} className="muted">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
