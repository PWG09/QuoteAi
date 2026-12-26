"use client";

import Link from "next/link";
import { ApiForm } from "@/components/form";
import { toCents } from "@/lib/money";

function build(form: FormData) {
  const priceCents = toCents(String(form.get("price")));
  if (priceCents === null) return "Enter a valid price.";
  return { name: form.get("name"), description: form.get("description"), priceCents };
}

export default function NewService() {
  return (
    <div className="narrow">
      <Link href="/services" className="muted small">← Services</Link>
      <h1>New service</h1>
      <ApiForm url="/api/services" next="/services" submitLabel="Create service" build={build}>
        <label className="label">Name<input className="input" name="name" required minLength={2} maxLength={160} /></label>
        <label className="label">Description<textarea className="textarea" name="description" maxLength={1000} /></label>
        <label className="label">Price (USD)<input className="input" name="price" type="number" inputMode="decimal" min="0" max="1000000" step=".01" required /></label>
      </ApiForm>
    </div>
  );
}
