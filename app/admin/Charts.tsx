import { useState } from "react";
import { day, type Visit } from "../../components/demo";
import { type Order } from "../../components/shop/checkout/model";
import { revenue, status, offset } from "./data";
import {
  IndianRupee,
  ShoppingBag,
  CalendarCheck,
  CreditCard,
} from "lucide-react";
const colors = [
  "#a32c50",
  "#eaa08b",
  "#429787",
  "#786aba",
  "#c59038",
  "#528bbd",
  "#b95884",
];
function Distribution({
  title,
  values,
  ring = false,
}: {
  title: string;
  values: string[];
  ring?: boolean;
}) {
  const [active, select] = useState("");
  const data = Array.from(new Set(values))
    .map((x) => [x, values.filter((v) => v === x).length] as const)
    .sort((a, b) => b[1] - a[1]);

  const stops = data.map(([, v], i) => {
    const start = data
      .slice(0, i)
      .reduce((a, x) => a + (100 * x[1]) / values.length, 0);
    const end = start + (100 * v) / values.length;
    const s = colors[i % 7] + " " + start + "% " + end + "%";
    return s;
  });
  return (
    <section>
      <h2>{title}</h2>
      {!values.length ? (
        "No matching records"
      ) : (
        <div className={ring ? "ringbox" : ""}>
          {ring && (
            <div
              className="ring"
              style={{ background: "conic-gradient(" + stops.join(",") + ")" }}
            >
              <div>
                {data.find((x) => x[0] === active)?.[1] ?? values.length}
                <small>{active || "Attempts"}</small>
              </div>
            </div>
          )}
          <div>
            {data.map(([x, n], i) => (
              <button
                key={x}
                className="legend"
                aria-pressed={active === x}
                onClick={() => select(active === x ? "" : x)}
              >
                <i style={{ background: colors[i % 7] }} />
                {x}
                <b>
                  {active === x
                    ? ((100 * n) / values.length).toFixed(1) + "%"
                    : n}
                </b>
                {!ring && (
                  <span
                    style={{
                      width: (100 * n) / data[0][1] + "%",
                      background: colors[i % 7],
                    }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
export function Charts({
  orders,
  visits,
  consents,
  cash,
  from,
  to,
  active,
  low,
  now,
}: {
  orders: Order[];
  visits: Visit[];
  consents: number;
  cash: (n: number) => string;
  from: string;
  to: string;
  active: number;
  low: number;
  now: Date;
}) {
  const [volume, toggle] = useState(false),
    [point, focus] = useState(-1);
  const paid = orders.filter((o) => status(o) === "Successful"),
    sum = revenue(paid);
  const days = Math.max(
      1,
      1 + Math.round((Date.parse(to) - Date.parse(from)) / 86400000),
    ),
    step = Math.ceil(days / 30);
  const points = Array.from({ length: Math.ceil(days / step) }, (_, i) => {
    const d = offset(new Date(from + "T12:00"), i * step),
      end = day(offset(d, step)),
      list = orders.filter(
        (o) =>
          day(new Date(o.created)) >= day(d) && day(new Date(o.created)) < end,
      );
    return {
      label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      n: volume ? list.length : revenue(list),
    };
  });
  const max = Math.max(1, ...points.map((x) => x.n)),
    line = points.map(({ n }, i) => [
      (i * 600) / Math.max(1, points.length - 1),
      168 - (158 * n) / max,
    ]),
    selected = points[point] || points.at(-1)!;
  const format = (n: number) => (volume ? n + " orders" : cash(n));
  return (
    <>
      <div className="metrics">
        {[
          ["Demo revenue", cash(sum)],
          ["Total orders", orders.length],
          ["Successful payments", paid.length],
          ["Consultations", visits.length],
        ].map(([label, n], i) => {
          const Icon = [IndianRupee, ShoppingBag, CreditCard, CalendarCheck][i];
          return (
            <section key={label}>
              <Icon />
              <span>{label}</span>
              <strong>{n}</strong>
            </section>
          );
        })}
      </div>
      <div className="plots">
        <section>
          <div className="flex">
            <h2>{volume ? "Order volume" : "Revenue trend"}</h2>
            <button onClick={() => toggle(!volume)}>
              Show {volume ? "revenue" : "orders"}
            </button>
          </div>
          <p aria-live="polite">
            {selected.label} · {format(selected.n)}{" "}
            {step > 1 && " per " + step + " days"}
          </p>
          <div className="scale">
            <small>{format(Math.max(...points.map((x) => x.n)))}</small>
            <small>0</small>
          </div>
          <svg
            viewBox="-6 0 612 180"
            role="img"
            aria-label={
              "Trend, peak " + format(Math.max(...points.map((x) => x.n)))
            }
          >
            <defs>
              <linearGradient id="fill" x2="0" y2="1">
                <stop stopColor="#ba4767" stopOpacity=".32" />
                <stop offset="1" stopColor="#ba4767" stopOpacity=".02" />
              </linearGradient>
            </defs>
            {[10, 63, 116, 168].map((y) => (
              <path
                key={y}
                d={"M0 " + y + "h600"}
                stroke="var(--edge)"
                strokeDasharray="5 4"
              />
            ))}
            <polygon
              points={
                "0,168 " + line.join(" ") + " " + line.at(-1)![0] + ",168"
              }
              fill="url(#fill)"
            />
            <polyline
              points={line.join(" ")}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {line.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={points[i] === selected ? 6 : 3}
                fill="var(--accent)"
                onMouseEnter={() => focus(i)}
              />
            ))}
          </svg>
          <input
            aria-label="Explore trend by date"
            type="range"
            min="0"
            max={points.length - 1}
            value={points.indexOf(selected)}
            onChange={(e) => focus(+e.target.value)}
          />
          <div className="flex">
            {points
              .filter(
                (_, i) =>
                  i === points.length - 1 ||
                  (i % Math.max(1, Math.round((points.length - 1) / 4)) === 0 &&
                    points.length - 1 - i > points.length / 8),
              )
              .map((x) => (
                <small key={x.label}>{x.label}</small>
              ))}
          </div>
        </section>
        <Distribution
          title="Payment methods"
          values={orders.map((o) => o.payment.method)}
          ring
        />
      </div>
      <div className="metrics minor">
        {Object.entries({
          "Average paid order": cash(Math.round(sum / (paid.length || 1))),
          Pending: orders.filter((o) => status(o) === "Pending").length,
          Failed: orders.filter((o) => status(o) === "Failed").length,
          "Cancelled orders": orders.filter((o) => o.delivery === "Cancelled")
            .length,
          Upcoming: visits.filter(
            (v) => v.status === "Confirmed" && Date.parse(v.slot) > +now,
          ).length,
          "Consent events": consents,
          "Active products": active,
          "Low stock variants": low,
        }).map(([k, v]) => (
          <section key={k}>
            {k}
            <b>{v}</b>
          </section>
        ))}
      </div>
      <div className="thirds">
        <Distribution
          title="Order status"
          values={orders.map((x) => x.delivery)}
        />
        <Distribution
          title="Products · paid lines"
          values={paid.flatMap((x) => x.items.map((i) => i.name))}
        />
        <Distribution
          title="Consultation demand"
          values={visits.map((v) => v.service)}
        />
      </div>
    </>
  );
}
