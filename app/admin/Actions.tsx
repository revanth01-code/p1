import { useState } from "react";
import {
  type Order,
  invoice,
  stages,
  saveOrder,
  readHistory,
} from "../../components/shop/checkout/model";
import {
  type Visit,
  edit,
  recordOrder,
  available,
  stock,
  type Item,
  getState,
  uid,
  day,
} from "../../components/demo";
import { owners, status, seed, download, offset } from "./data";
import { products } from "../../components/shop/products";
export type Finish = (message: string) => void;
export function Fulfil({
  o,
  done,
  orders,
}: {
  o: Order;
  done: Finish;
  orders: Order[];
}) {
  const i = stages.findIndex((x) => x === o.delivery);
  function update(next: Order, label: string) {
    if (readHistory().find((x) => x.id === o.id) !== o)
      return done("Order changed. Reopen to review.");
    if (next.reserved && !o.reserved && !available(o.items))
      return done("Stock or prices changed. Retry checkout.");
    saveOrder(next);
    recordOrder(next, label);
    done(label);
  }
  const history = [o];
  for (let j = 0; j < orders.length; j++) {
    const parent = orders.find((x) => x.id === history[0].previous);
    if (!parent) break;
    history.unshift(parent);
  }
  for (let j = 0; j < orders.length; j++) {
    const child = orders.find((x) => x.previous === history.at(-1)?.id);
    if (!child) break;
    history.push(child);
  }
  return (
    <>
      <pre>{invoice(o)}</pre>
      <h3>Payment attempts</h3>
      {history.map((x) => (
        <p key={x.id}>
          {x.payment.reference} · {new Date(x.created).toLocaleString()} ·{" "}
          {status(x)}
        </p>
      ))}
      <div className="tools">
        <button onClick={() => download(o.id + ".txt", invoice(o))}>
          Download sample invoice
        </button>
        <button onClick={() => window.print()}>Print order</button>
        {!seed(o.id) && (
          <>
            {i >= 0 && i < 5 && (
              <button
                className="primary"
                onClick={() =>
                  update({ ...o, delivery: stages[i + 1] }, stages[i + 1])
                }
              >
                Advance to {stages[i + 1]}
              </button>
            )}
            {o.delivery === "On hold" && (
              <button
                onClick={() =>
                  update(
                    {
                      ...o,
                      delivery: "Order placed",
                      reserved: true,
                      payment: { ...o.payment, outcome: "Success" },
                    },
                    "Payment approved",
                  )
                }
              >
                Simulate approval
              </button>
            )}
            {i !== 5 && o.delivery !== "Cancelled" && (
              <button
                onClick={() =>
                  update({ ...o, delivery: "Cancelled" }, "Order cancelled")
                }
              >
                Cancel order
              </button>
            )}
            {status(o) === "Successful" && (
              <button
                onClick={() =>
                  update(
                    {
                      ...o,
                      refunded: true,
                      delivery: i === 5 ? "Delivered" : "Cancelled",
                    },
                    "Simulated refund",
                  )
                }
              >
                Simulate refund
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
export function Booking({ v, done }: { v: Visit; done: Finish }) {
  const [slot, set] = useState(v.slot),
    [owner, assign] = useState(v.owner === "Unassigned" ? owners[0] : v.owner);
  if (seed(v.id) || ["Completed", "Cancelled"].includes(v.status)) return null;
  function save(next: Visit["status"]) {
    const s = getState(),
      time = Date.parse(slot);
    if (s.visits.find((x) => x.id === v.id) !== v)
      return done("Request changed. Please reopen.");
    if (next === "Confirmed") {
      if (!Number.isFinite(time) || time <= Date.now())
        return alert("Select a future time.");
      if (
        s.visits.some(
          (x) =>
            x.id !== v.id &&
            x.status === "Confirmed" &&
            x.owner === owner &&
            Math.abs(Date.parse(x.slot) - time) < 1800000,
        )
      )
        return alert("Coordinator already assigned in this 30-minute slot.");
    }
    const updated =
      next === "Confirmed"
        ? { ...v, slot, owner, status: next }
        : { ...v, status: next };
    edit(
      (s) => {
        s.visits = s.visits.map((x) =>
          x.id === v.id ? { ...updated, updated: Date.now() } : x,
        );
      },
      "Appointment " +
        next +
        " · " +
        v.id +
        " · " +
        updated.slot +
        " · " +
        updated.owner,
    );
    done("Appointment " + next);
  }
  return (
    <>
      <label>
        Coordinator
        <select value={owner} onChange={(e) => assign(e.target.value)}>
          {owners.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Local start · 30 minutes
        <input
          type="datetime-local"
          value={slot}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <div className="tools">
        <button className="primary" onClick={() => save("Confirmed")}>
          {v.status === "Confirmed" ? "Reschedule" : "Confirm request"}
        </button>
        {v.status === "Confirmed" && (
          <button onClick={() => save("Completed")}>Mark completed</button>
        )}
        <button onClick={() => save("Cancelled")}>Cancel request</button>
      </div>
    </>
  );
}
export function ProductForm({ item, done }: { item?: Item; done: Finish }) {
  const [p, set] = useState<Item>(() =>
    item
      ? { ...item, stock: item.stock.map((_, i) => stock(item, i)) }
      : {
          ...products[0],
          name: "",
          slug: uid("local"),
          description: "",
          type: "Sample bottle",
          stock: [20, 20],
          hidden: false,
        },
  );
  const [baseline] = useState(readHistory);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!p.name.trim() || p.sizes[0] >= p.sizes[1])
          return alert("Enter a name and two increasing sizes.");
        if (
          readHistory() !== baseline ||
          getState().items.find((x) => x.slug === p.slug) !== item
        )
          return done("Stock changed. Reopen to edit.");
        const updated = {
          ...p,
          stock: p.stock.map(
            (n, i) => n + (item ? item.stock[i] - stock(item, i) : 0),
          ),
        };
        edit(
          (s) => {
            s.items = [updated, ...s.items.filter((x) => x.slug !== p.slug)];
          },
          "Product saved · " +
            p.name +
            (Math.min(...p.stock) <= 5 ? " · Low stock" : ""),
        );
        done("Product saved");
      }}
    >
      <p>Fictional catalogue only · Bottle packaging</p>
      {(["name", "category", "description"] as const).map((k) => (
        <label key={k}>
          {k}
          <input
            required
            maxLength={k === "description" ? 300 : 48}
            value={p[k]}
            onChange={(e) => set({ ...p, [k]: e.target.value })}
          />
        </label>
      ))}
      {[0, 1].map((i) => (
        <div className="thirds" key={i}>
          {(["sizes", "prices", "stock"] as const).map((k, j) => (
            <label key={k}>
              {["Size (ml)", "Price (INR)", "Available"][j]}
              <input
                required
                type="number"
                min={j === 2 ? 0 : 1}
                max={1000000}
                value={p[k][i] || (j === 2 ? 0 : "")}
                onChange={(e) =>
                  set({
                    ...p,
                    [k]: p[k].map((x, n) => (i === n ? +e.target.value : x)),
                  })
                }
              />
            </label>
          ))}
        </div>
      ))}
      <label>
        <input
          type="checkbox"
          checked={p.hidden}
          onChange={(e) => set({ ...p, hidden: e.target.checked })}
        />{" "}
        Archive and hide
      </label>
      <button className="primary">Save product</button>
    </form>
  );
}
export function Calendar({
  visits,
  open,
  now,
}: {
  visits: Visit[];
  open: (id: string) => void;
  now: Date;
}) {
  const [mode, view] = useState("Month"),
    [date, set] = useState(day(now));
  const d = new Date(date + "T12:00"),
    month = mode === "Month",
    week = mode === "Week",
    start = month ? new Date(d.getFullYear(), d.getMonth(), 1, 12) : d;
  const first = offset(start, month || week ? -start.getDay() : 0);
  function move(n: number) {
    set(
      day(
        month
          ? new Date(d.getFullYear(), d.getMonth() + n, 1)
          : offset(d, week ? n * 7 : n),
      ),
    );
  }
  return (
    <section>
      <div className="tools">
        {["Day", "Week", "Month"].map((x) => (
          <button key={x} aria-pressed={mode === x} onClick={() => view(x)}>
            {x}
          </button>
        ))}
        <button onClick={() => move(-1)}>Previous</button>
        <input
          type="date"
          aria-label="Calendar date"
          value={date}
          onChange={(e) => e.target.value && set(e.target.value)}
        />
        <button onClick={() => move(1)}>Next</button>
      </div>
      <div className={mode === "Day" ? "" : "days"}>
        {Array.from({ length: month ? 42 : week ? 7 : 1 }, (_, i) => {
          const t = offset(first, i),
            key = day(t);
          return (
            <div key={key}>
              <button
                aria-pressed={key === date}
                onClick={() => {
                  set(key);
                  view("Day");
                }}
              >
                {t.toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "numeric",
                })}
              </button>
              {visits
                .filter((v) => v.slot.startsWith(key))
                .map((v) => (
                  <button
                    className="slot"
                    key={v.id}
                    onClick={() => open(v.id)}
                  >
                    {v.slot.slice(11)} {v.service} · {v.status}
                  </button>
                ))}
            </div>
          );
        })}
      </div>
      <h3>Upcoming appointments</h3>
      {visits
        .filter((v) => v.status === "Confirmed" && Date.parse(v.slot) > +now)
        .sort((a, b) => a.slot.localeCompare(b.slot))
        .map((v) => (
          <button key={v.id} onClick={() => open(v.id)}>
            {v.slot.replace("T", " ")} · {v.service} · {v.owner}
          </button>
        ))}
    </section>
  );
}
