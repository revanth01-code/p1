import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { useAnimate } from "motion/react-mini";
import { ArrowLeft, PackageOpen, FlaskConical } from "lucide-react";
import { money } from "../products";
import { totals, type Order } from "./model";
export function Frame({
  title,
  children,
  warning = false,
  orders = false,
}: {
  title: string;
  children: ReactNode;
  warning?: boolean;
  orders?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(title);
  useEffect(() => {
    if (
      previous.current !== title ||
      [
        "Order confirmed",
        "Payment pending",
        "Payment failed",
        "Order cancelled",
      ].includes(title)
    ) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      previous.current = title;
    }
  }, [title]);
  return (
    <div className="checkout pay">
      <div className="row payLinks">
        <Link prefetch={false} href="/shop#collection">
          <ArrowLeft size={16} />
          Continue shopping
        </Link>
        <Link
          prefetch={false}
          href={orders ? "/shop/checkout" : "/shop/orders"}
        >
          <PackageOpen size={17} />
          {orders ? "Checkout" : "Order history"}
        </Link>
      </div>
      <div className="payTitle">
        <h1 tabIndex={-1} ref={heading}>
          {title}
        </h1>
        <span>
          <FlaskConical size={16} />
          Demo only · No money moves
        </span>
      </div>
      {warning && (
        <p role="alert">
          Browser storage unavailable. This demo may be lost on reload.
        </p>
      )}
      {children}
    </div>
  );
}
export function Summary({
  order,
  children,
  compact = false,
}: {
  order: Pick<Order, "items" | "coupon" | "express">;
  children?: ReactNode;
  compact?: boolean;
}) {
  const t = totals(order);
  const [scope, animate] = useAnimate();
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      void animate(
        scope.current,
        { opacity: [0.5, 1], transform: ["translateY(4px)", "translateY(0)"] },
        { duration: 0.2 },
      );
  }, [animate, scope, t.total]);
  return (
    <aside className="payPanel paySummary">
      <h2>Order summary</h2>
      {!compact &&
        order.items.map((i) => (
          <div className="payProduct" key={i.id}>
            <Image src={i.image} alt="" width={52} height={66} />
            <div>
              {i.name}
              <small>
                {i.ml} ml · Qty {i.quantity}
              </small>
            </div>
            {money(i.price * i.quantity)}
          </div>
        ))}
      <div className="payCosts">
        <div className="row">
          Subtotal <span>{money(t.subtotal)}</span>
        </div>
        {t.discount > 0 && (
          <div className="row">
            {order.coupon}
            <span>−{money(t.discount)}</span>
          </div>
        )}
        <div className="row">
          {order.express ? "Express" : "Standard"} shipping{" "}
          <span>{t.shipping ? money(t.shipping) : "Free"}</span>
        </div>
      </div>
      <div className="row payTotal" aria-live="polite">
        Total <strong ref={scope}>{money(t.total)}</strong>
      </div>
      {children}
    </aside>
  );
}
