import { money } from "@/lib/money";

export type LineItem = { description: string; quantity: number; unitPriceCents: number; lineTotalCents: number };

export function ItemsTable({ items, totalCents }: { items: LineItem[]; totalCents: number }) {
  return (
    <>
      <div className="tablewrap">
        <table className="table">
          <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i}>
                <td>{item.description}</td>
                <td>{item.quantity}</td>
                <td>{money(item.unitPriceCents)}</td>
                <td>{money(item.lineTotalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="total">Total {money(totalCents)}</div>
    </>
  );
}
