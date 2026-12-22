"use client";
import { useBag } from "../Bag";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Check, Clock3, X, Download } from "lucide-react";
import { money } from "../products";
import { Frame, Summary } from "./Shared";
import {
  stages,
  profiles,
  estimate,
  invoice,
  paymentStatus,
  totals,
  readHistory,
  saveOrder,
  storageUnavailable,
  makeOrder,
  cartItems,
  type Order,
  type OrderHistory,
} from "./model";
function Invoice({ order }: { order: Order }) {
  const content = invoice(order);
  return (
    <div className="payInvoice">
      <details>
        <summary>Preview demo invoice</summary>
        <pre>{content}</pre>
      </details>
      <a
        className="inline"
        download={order.id + ".txt"}
        href={"data:text/plain;charset=utf-8," + encodeURIComponent(content)}
      >
        <Download size={16} />
        Download demo invoice
      </a>
    </div>
  );
}
function Info({ order: o }: { order: Order }) {
  return (
    <>
      <small>Demo order</small>
      <strong>{o.id}</strong>
      <div className="payCosts">
        <p>
          {o.payment.method} · {o.payment.option}
        </p>
        <p>
          Payment · <strong>{paymentStatus(o)}</strong>
        </p>
        <small>Simulated reference · {o.payment.reference}</small>
      </div>
      <p>{profiles[o.profile]}</p>
      <small>
        {o.express ? "Express" : "Standard"} ·{" "}
        {o.delivery === "Cancelled" ||
        o.delivery === "On hold" ||
        o.delivery === "Delivered"
          ? o.delivery
          : "Estimated " + estimate(o)}{" "}
        · Simulated
      </small>
    </>
  );
}
export function Result({
  order: o,
  retry,
  warning,
  preview = false,
}: {
  order: Order;
  retry?: () => void;
  warning: boolean;
  preview?: boolean;
}) {
  const success = o.payment.outcome === "Success" && o.delivery !== "Cancelled",
    pending = o.delivery === "On hold";
  const Icon = success ? Check : pending ? Clock3 : X;
  return (
    <Frame
      title={
        success
          ? "Order confirmed"
          : pending
            ? "Payment pending"
            : o.payment.outcome === "Failed"
              ? "Payment failed"
              : "Order cancelled"
      }
      warning={warning}
    >
      <div className="payGrid">
        <div className="payPanel">
          <div className="paySeal">
            <Icon size={34} />
          </div>
          <h2 role="status">
            {success
              ? "Thank you, " + profiles[o.profile].split(" ")[0] + "."
              : pending
                ? "Your order is on hold."
                : "No payment was taken."}
          </h2>
          {preview && <p>Example order for preview only.</p>}
          {pending && retry && <p>Retrying cancels this pending simulation.</p>}
          <Info order={o} />
          {!success && retry && (
            <button className="pill" onClick={retry}>
              Retry payment
            </button>
          )}
          <Link
            prefetch={false}
            className={success ? "pill" : "inline"}
            href={"/shop/orders?view=tracking" + (preview ? "" : "&id=" + o.id)}
          >
            View order details
          </Link>
        </div>
        <Summary order={o}>{success && <Invoice order={o} />}</Summary>
      </div>
    </Frame>
  );
}
function Timeline({
  order,
  update,
}: {
  order: Order;
  update: (o: Order) => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const index = stages.findIndex((s) => s === order.delivery);
  return (
    <div className="payTracking">
      <h2>Simulated tracking</h2>
      <ol aria-live="polite">
        {(index < 0 ? [order.delivery] : stages).map((s, i) => (
          <li
            key={s}
            aria-current={s === order.delivery ? "step" : undefined}
            className={index < 0 || i <= index ? "reached" : ""}
          >
            {s}
          </li>
        ))}
      </ol>
      {index >= 0 && index < stages.length - 1 && (
        <button
          className="pill"
          onClick={() => update({ ...order, delivery: stages[index + 1] })}
        >
          Advance demo status
        </button>
      )}
      {order.delivery !== "Cancelled" &&
        order.delivery !== "Delivered" &&
        (confirm ? (
          <>
            <button
              className="inline"
              onClick={() => update({ ...order, delivery: "Cancelled" })}
            >
              Confirm cancellation
            </button>
            <button className="inline" onClick={() => setConfirm(false)}>
              Keep order
            </button>
          </>
        ) : (
          <button className="inline" onClick={() => setConfirm(true)}>
            Cancel demo order
          </button>
        ))}
    </div>
  );
}
export default function Orders() {
  const ready = useBag((state) => !!state.dialog);
  return ready ? (
    <HistoryView />
  ) : (
    <Frame title="Order history" orders>
      <div role="status">Loading orders…</div>
    </Frame>
  );
}
function HistoryView() {
  const params = useSearchParams();
  const id = params.get("id"),
    view = params.get("view");
  const [records, setRecords] = useState<OrderHistory>(readHistory);
  const [example, setExample] = useState(() =>
    makeOrder(
      {
        items: cartItems({ "silk-oil-0": 1, "dewdrop-serum-1": 1 }),
        profile: 0,
        coupon: "GLOW10",
        express: false,
      },
      "UPI",
      "Google Pay",
      "Success",
    ),
  );
  const selected = id
    ? records?.find((o) => o.id === id)
    : records?.[0] || example;
  const warning = storageUnavailable();
  if (view === "confirmation" && selected)
    return (
      <Result
        order={selected}
        warning={warning}
        preview={selected === example}
      />
    );
  if (view === "tracking" && selected)
    return (
      <Frame title="Order details" warning={warning}>
        <div className="payGrid">
          <div className="payPanel payEnter">
            {selected === example && (
              <p>Example only · Changes last for this preview.</p>
            )}
            <Info order={selected} />
            <Timeline
              order={selected}
              update={(next) => {
                if (selected === example) setExample(next);
                else {
                  saveOrder(next);
                  setRecords(readHistory());
                }
              }}
            />
          </div>
          <Summary order={selected}>
            {selected.payment.outcome === "Success" &&
              selected.delivery !== "Cancelled" && <Invoice order={selected} />}
          </Summary>
        </div>
      </Frame>
    );
  return (
    <Frame title="Order history" orders warning={warning}>
      <div className="payPanel">
        <h2>On this browser</h2>
        <p>
          Fictional orders and payment attempts only. Clearing browser data
          removes them.
        </p>
        {id && records && !selected && (
          <p role="alert">This order is unavailable on this browser.</p>
        )}
        {records?.length === 0 && <p>No demo orders yet.</p>}
        {records?.map((o) => (
          <article className="payHistory" key={o.id}>
            <small>{new Date(o.created).toLocaleString("en-IN")}</small>
            <strong>
              {o.id} · {money(totals(o).total)}
            </strong>
            <p>
              {o.payment.method} · {paymentStatus(o)} · {o.delivery}
            </p>
            <Link
              prefetch={false}
              className="inline"
              href={"/shop/orders?view=tracking&id=" + o.id}
            >
              View order details
            </Link>
            {o.payment.outcome === "Success" && o.delivery !== "Cancelled" && (
              <Invoice order={o} />
            )}
          </article>
        ))}
      </div>
    </Frame>
  );
}
