"use client";
import { useDemo, useOrders, available, recordOrder } from "../../demo";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Smartphone,
  CreditCard,
  Landmark,
  Wallet,
  Banknote,
  CalendarDays,
  Clock3,
  Truck,
  MapPin,
  ArrowRight,
  LoaderCircle,
  Tag,
} from "lucide-react";
import { useBag, Contents, change } from "../Bag";
import { money } from "../products";
import { Frame, Summary } from "./Shared";
import { Result } from "./Orders";
import {
  cartItems,
  makeOrder,
  methods,
  profiles,
  outcomes,
  readHistory,
  saveOrder,
  totals,
  type Method,
  type Outcome,
} from "./model";
const icons = [
  Smartphone,
  CreditCard,
  Landmark,
  Wallet,
  Banknote,
  CalendarDays,
  Clock3,
];
const steps = [
  "Cart",
  "Delivery",
  "Shipping",
  "Payment",
  "Processing",
  "Result",
];
const titles = [
  "Review your cart",
  "Delivery details",
  "Shipping method",
  "Payment method",
  "Processing demo",
];
const initial = {
  profile: 0,
  express: false,
  coupon: "",
  method: "UPI" as Method,
  option: methods.UPI[0],
  outcome: "Success" as Outcome,
};
const draftKey = "alovia-demo-draft";
function loadDraft() {
  try {
    const d = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    if (
      d &&
      Object.hasOwn(methods, d.method) &&
      methods[d.method as Method].includes(d.option) &&
      outcomes.includes(d.outcome) &&
      [0, 1].includes(d.profile) &&
      typeof d.express === "boolean" &&
      ["", "GLOW10", "CARE100"].includes(d.coupon)
    )
      return d as typeof initial;
  } catch {}
  return initial;
}
function url(step: number, id?: string) {
  history.replaceState(
    null,
    "",
    "/shop/checkout?step=" +
      steps[step].toLowerCase() +
      (id ? "&id=" + encodeURIComponent(id) : ""),
  );
}
export default function Checkout() {
  const ready = useBag((state) => !!state.dialog);
  return ready ? (
    <Flow />
  ) : (
    <Frame title={titles[0]}>
      <div className="checkoutReserve" role="status">
        Loading cart…
      </div>
    </Frame>
  );
}
function Flow() {
  const { lines, local } = useBag();
  const [start] = useState(() => {
    const params = new URLSearchParams(location.search);
    const index = steps.findIndex(
      (s) => s.toLowerCase() === params.get("step"),
    );
    const saved =
      index >= 4
        ? readHistory().find((o) => o.id === params.get("id"))
        : undefined;

    return { saved, step: saved ? 5 : index > 0 && index < 4 ? index : 0 };
  });
  const [step, setStep] = useState(start.step),
    [draft, setDraft] = useState(loadDraft),
    [record, setRecord] = useState(start.saved),
    [warning, warn] = useState(false);
  const lock = useRef(false);
  const { profile, express, method, option, coupon, outcome } = draft;
  const previous = useRef<string | undefined>(undefined);
  const state = useDemo();
  const records = useOrders();
  const items = cartItems(lines, state.items),
    basket = { profile, express, coupon, items };
  const { total } = totals(basket);
  useEffect(() => {
    if (step !== 4 || !record) return;
    const timer = setTimeout(() => {
      url(5, record.id);
      setStep(5);
    }, 1550);
    return () => clearTimeout(timer);
  }, [step, record]);
  function update(patch: Partial<typeof initial>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  function go(i: number) {
    setStep(i);
    url(i);
  }
  function submit() {
    if (lock.current || !items.length) return;
    if (!available(items)) {
      alert("Stock or pricing changed. Review the cart before continuing.");
      return;
    }
    lock.current = true;
    const order = makeOrder(basket, method, option, outcome);
    order.reserved = outcome === "Success";
    order.previous = previous.current;
    if (!saveOrder(order)) warn(true);
    recordOrder(order, "New order · " + method + " · " + outcome);
    setRecord(order);
    url(4, order.id);
    setStep(4);
    if (outcome === "Success") {
      for (const item of items) change(item.id, 0);
      update(initial);
    }
  }
  function retry() {
    const latest = readHistory().find((o) => o.id === record?.id);
    if (latest?.payment.outcome === "Success") return;
    previous.current = record?.id;
    if (latest?.payment.outcome === "Pending" && latest.delivery === "On hold")
      saveOrder({ ...latest, delivery: "Cancelled" });
    lock.current = false;
    update({ outcome: "Success" });
    setRecord(undefined);
    go(3);
  }
  if (step === 5 && record)
    return (
      <Result
        order={records.find((x) => x.id === record.id) || record}
        retry={retry}
        warning={warning || !local}
      />
    );
  return (
    <Frame title={titles[step]} warning={warning || !local}>
      <ol className="paySteps" aria-label="Checkout progress">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={i <= step ? "reached" : ""}
          >
            <button disabled={i >= step || step === 4} onClick={() => go(i)}>
              <span>{i < step ? <Check size={15} /> : i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      {step === 4 ? (
        <div className="payPanel payBusy" role="status">
          <LoaderCircle size={46} />
          <h2>Simulating your order…</h2>
          <p>No payment request is sent.</p>
        </div>
      ) : !items.length ? (
        <div className="payPanel payBusy">
          <h2>Your cart is empty.</h2>
          {step > 0 && (
            <p role="alert">Add a product to continue with this simulation.</p>
          )}
          <button className="pill" onClick={() => change("dewdrop-serum-0", 1)}>
            Add sample serum
          </button>
        </div>
      ) : (
        <div className="payGrid">
          <div key={step} className="payEnter">
            {step === 0 && (
              <div className="payPanel">
                <h2>Your selection</h2>
                <Contents checkout />
              </div>
            )}
            {step === 1 && (
              <div className="payPanel">
                <h2>Sample address</h2>
                <p>Choose a fictional recipient. Nothing will be shipped.</p>
                {profiles.map((p, i) => (
                  <button
                    key={p}
                    className="payChoice"
                    aria-pressed={profile === i}
                    onClick={() => update({ profile: i })}
                  >
                    <MapPin />
                    <span>
                      {p.split(" · ")[0]}
                      <small>{p.slice(p.indexOf(" · ") + 3)}</small>
                    </span>
                  </button>
                ))}
              </div>
            )}
            {step === 2 && (
              <div className="payPanel">
                <h2>Delivery speed</h2>
                <p>{profiles[profile]}</p>
                {["Standard", "Express"].map((s, i) => (
                  <button
                    key={s}
                    className="payChoice"
                    aria-pressed={express === !!i}
                    onClick={() => update({ express: !!i })}
                  >
                    <Truck />
                    <span>
                      {s}
                      <small>{i ? "2 days · ₹149" : "5 days · Free"}</small>
                    </span>
                  </button>
                ))}
              </div>
            )}
            {step === 3 && (
              <>
                {(Object.keys(methods) as Method[]).map((m, i) => {
                  const Icon = icons[i],
                    active = m === method;
                  return (
                    <div
                      key={m}
                      className={"payMethod " + (active ? "chosen" : "")}
                    >
                      <button
                        aria-expanded={active}
                        onClick={() =>
                          update({ method: m, option: methods[m][0] })
                        }
                      >
                        <Icon size={21} />
                        <strong>{m}</strong>
                        {active ? (
                          <Check size={19} />
                        ) : (
                          <ChevronDown size={18} />
                        )}
                      </button>
                      {active && (
                        <div className="payOptions payEnter">
                          {methods[m].map((o) => (
                            <button
                              key={o}
                              aria-pressed={option === o}
                              onClick={() => update({ option: o })}
                            >
                              {o}
                            </button>
                          ))}
                          {option === "Demo QR" && (
                            <div className="payQR">DEMO · NOT SCANNABLE</div>
                          )}
                          {method === "EMI" && (
                            <small>
                              Approx. ₹{(total / parseInt(option)).toFixed(2)}{" "}
                              per month · Fictional plan
                            </small>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
            {step > 0 && (
              <button className="inline" onClick={() => go(step - 1)}>
                ← Back to {steps[step - 1].toLowerCase()}
              </button>
            )}
          </div>
          <Summary order={basket} compact={step === 0}>
            <label>
              <Tag size={16} />
              Demo coupon
              <select
                value={coupon}
                onChange={(e) => update({ coupon: e.target.value })}
              >
                <option value="">No coupon</option>
                <option value="GLOW10">GLOW10 · 10% off</option>
                <option value="CARE100">CARE100 · ₹100 off</option>
              </select>
            </label>
            {step === 3 && (
              <>
                <small>{profiles[profile]}</small>
                <label>
                  Demo outcome
                  <select
                    value={outcome}
                    onChange={(e) =>
                      update({ outcome: e.target.value as Outcome })
                    }
                  >
                    {outcomes.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
                <small>
                  {method} · {option}
                </small>
              </>
            )}
            <button
              className="pill"
              onClick={() => (step < 3 ? go(step + 1) : submit())}
            >
              {step < 3
                ? "Continue to " + steps[step + 1].toLowerCase()
                : "Simulate order · " + money(total)}
              <ArrowRight size={17} />
            </button>
          </Summary>
        </div>
      )}
    </Frame>
  );
}
