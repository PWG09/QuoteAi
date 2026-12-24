"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

/** Form that posts to our API, blocks double submits, shows errors and then moves on. */
export function ApiForm({
  url,
  next,
  submitLabel,
  build,
  children,
}: {
  url: string;
  next: string;
  submitLabel: string;
  /** Returns the request body, or a message when something is missing. */
  build: (form: FormData) => object | string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = build(new FormData(event.currentTarget));
    if (typeof body === "string") return setError(body);
    setSaving(true);
    setError("");
    const result = await api(url, body);
    if (result.error) {
      setError(result.error);
      return setSaving(false);
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form className="form" onSubmit={submit}>
      {children}
      {error && <div className="error" role="alert">{error}</div>}
      <button className="btn primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}
