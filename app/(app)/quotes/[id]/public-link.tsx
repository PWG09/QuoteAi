"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export function PublicLink({ quoteId, canRevoke }: { quoteId: string; canRevoke: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(method: "POST" | "DELETE") {
    setBusy(true);
    setError("");
    setMessage("");
    const result = await api<{ url?: string }>(`/api/quotes/${quoteId}/public-link`, undefined, method);
    if (result.error) setError(result.error);
    else {
      setUrl(result.data?.url ?? "");
      if (method === "DELETE") setMessage("All customer links for this quote are off.");
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <div className="form">
      <div className="actions">
        <button className="btn primary" disabled={busy} onClick={() => run("POST")}>Create customer link</button>
        {canRevoke && <button className="btn" disabled={busy} onClick={() => run("DELETE")}>Turn off links</button>}
      </div>
      {url && (
        <div className="success" role="status">
          Copy this link now. For security it is shown only once: <a className="link" href={url} target="_blank" rel="noopener noreferrer">{url}</a>
        </div>
      )}
      {message && <div className="success" role="status">{message}</div>}
      {error && <div className="error" role="alert">{error}</div>}
    </div>
  );
}
