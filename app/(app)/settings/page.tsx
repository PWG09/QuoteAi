import { requireSession } from "@/lib/auth";

export default async function Settings() {
  const { user, org } = await requireSession();
  return (
    <>
      <div className="eyebrow">Account</div>
      <h1>Settings</h1>
      <div className="card">
        <b>Signed in as</b>
        <p className="muted">{user.email}</p>
        <b>Workspace</b>
        <p className="muted">
          {org ? `${org.name} · ${org.role}` : "Your account has no active workspace. Ask your workspace owner to add you."}
        </p>
      </div>
    </>
  );
}
