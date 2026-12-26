"use client";

import Link from "next/link";
import { ApiForm } from "@/components/form";

export default function NewCustomer() {
  return (
    <div className="narrow">
      <Link href="/customers" className="muted small">← Customers</Link>
      <h1>New customer</h1>
      <ApiForm url="/api/customers" next="/customers" submitLabel="Create customer" build={(form) => Object.fromEntries(form)}>
        <label className="label">Name<input className="input" name="name" required minLength={2} maxLength={120} /></label>
        <label className="label">Email<input className="input" name="email" type="email" maxLength={254} /></label>
        <label className="label">Phone<input className="input" name="phone" type="tel" maxLength={40} /></label>
      </ApiForm>
    </div>
  );
}
