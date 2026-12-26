"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { money, toCents } from "@/lib/money";

type Customer = { id: string; name: string };
type Service = { id: string; name: string; price_cents: number };
/** Quantity and price stay as typed text so the inputs behave normally while editing. */
type Item = { key: number; serviceId: string | null; description: string; quantity: string; price: string };
type Draft = { items: { description: string; quantity: number; unitPriceCents: number }[]; notes?: string | null };

let nextKey = 0;
const toItem = (description: string, cents: number, quantity = 1, serviceId: string | null = null): Item => ({
  key: nextKey++,
  serviceId,
  description,
  quantity: String(quantity),
  price: (cents / 100).toFixed(2),
});

const quantityOf = (item: Item) => (/^[1-9]\d{0,4}$/.test(item.quantity) ? Number(item.quantity) : null);

export function QuoteBuilder({ customers, services }: { customers: Customer[]; services: Service[] }) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState("");
  const [title, setTitle] = useState("New estimate");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "ai" | "save">("");

  const total = items.reduce((sum, item) => sum + (quantityOf(item) ?? 0) * (toCents(item.price) ?? 0), 0);
  const update = (key: number, change: Partial<Item>) =>
    setItems((list) => list.map((item) => (item.key === key ? { ...item, ...change } : item)));

  function addService(id: string) {
    const service = services.find((s) => s.id === id);
    if (service) setItems((list) => [...list, toItem(service.name, service.price_cents, 1, service.id)]);
  }

  async function draftWithAi() {
    setBusy("ai");
    setError("");
    const result = await api<Draft>("/api/ai/quote", { input: aiInput });
    if (result.data) {
      const drafted = result.data.items.map((i) => toItem(i.description, i.unitPriceCents, i.quantity));
      setItems((list) => [...list, ...drafted]);
      if (result.data.notes) setNotes(result.data.notes);
    } else setError(result.error ?? "");
    setBusy("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const rows = items.map((item) => ({
      serviceId: item.serviceId,
      description: item.description,
      quantity: quantityOf(item),
      unitPriceCents: toCents(item.price),
    }));
    if (rows.some((row) => row.quantity === null || row.unitPriceCents === null)) {
      return setError("Every item needs a whole-number quantity and a valid price.");
    }
    setBusy("save");
    setError("");
    const result = await api<{ id: string }>("/api/quotes", { customerId, title, notes, items: rows });
    if (result.data) {
      router.push(`/quotes/${result.data.id}`);
      router.refresh();
    } else {
      setError(result.error ?? "");
      setBusy("");
    }
  }

  return (
    <div className="grid grid2">
      <form className="card form" onSubmit={save}>
        <label className="label">
          Customer
          <select className="select" required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select customer</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="label">
          Title
          <input className="input" required minLength={2} maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="label">
          Notes
          <textarea className="textarea" maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <label className="label">
          Add service
          <select className="select" value="" onChange={(e) => addService(e.target.value)}>
            <option value="">{services.length ? "Choose service…" : "No services yet"}</option>
            {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {money(s.price_cents)}</option>)}
          </select>
        </label>
        {items.map((item) => (
          <fieldset className="card item" key={item.key}>
            <div className="itemhead">
              <b>{item.description}</b>
              <button
                type="button"
                className="linkbtn"
                aria-label={`Remove ${item.description}`}
                onClick={() => setItems((list) => list.filter((i) => i.key !== item.key))}
              >
                Remove
              </button>
            </div>
            <div className="grid itemfields">
              <label className="label">
                Qty
                <input className="input" type="number" inputMode="numeric" min="1" max="10000" step="1" required value={item.quantity} onChange={(e) => update(item.key, { quantity: e.target.value })} />
              </label>
              <label className="label">
                Unit price
                <input className="input" type="number" inputMode="decimal" min="0" max="1000000" step=".01" required value={item.price} onChange={(e) => update(item.key, { price: e.target.value })} />
              </label>
            </div>
          </fieldset>
        ))}
        <div className="total">Total {money(total)}</div>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="btn primary" disabled={!!busy || !items.length}>{busy === "save" ? "Saving…" : "Save quote"}</button>
      </form>
      <div className="card form start">
        <b>AI quote assistant</b>
        <p className="muted small">Describe the job and review the draft. Prices are suggestions, so check them before sending.</p>
        <label className="label">
          Job description
          <textarea className="textarea" maxLength={6000} value={aiInput} onChange={(e) => setAiInput(e.target.value)} placeholder="Example: Full exterior detail, paint decontamination and ceramic spray for a midsize SUV." />
        </label>
        <button type="button" className="btn" disabled={!!busy || aiInput.trim().length < 3} onClick={draftWithAi}>
          {busy === "ai" ? "Drafting…" : "Generate draft"}
        </button>
      </div>
    </div>
  );
}
