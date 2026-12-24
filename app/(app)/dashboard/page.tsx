import Link from "next/link";
import { requireOrg } from "@/lib/auth";

const ACTIONS = [
  ["/customers", "Manage customers", "Contact details for everyone you quote."],
  ["/services", "Build service catalog", "Reusable services with set prices."],
  ["/quotes/new", "Create a quote", "Start from your services or an AI draft."],
];

export default async function Dashboard() {
  const { supabase, org } = await requireOrg();
  const tables = ["customers", "services", "quotes"] as const;
  const counts = await Promise.all(
    tables.map((table) =>
      supabase.from(table).select("id", { count: "exact", head: true }).eq("organization_id", org.id),
    ),
  );

  return (
    <>
      <div className="pagehead">
        <div>
          <div className="eyebrow">Workspace</div>
          <h1>{org.name}</h1>
        </div>
      </div>
      <div className="grid grid3">
        {tables.map((table, i) => (
          <div className="card" key={table}>
            <div className="muted small capitalize">{table}</div>
            <div className="metric">{counts[i].count ?? "—"}</div>
          </div>
        ))}
      </div>
      <div className="grid grid3 mt">
        {ACTIONS.map(([href, title, text]) => (
          <Link className="card" href={href} key={href}>
            <b>{title}</b>
            <p className="muted small">{text}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
