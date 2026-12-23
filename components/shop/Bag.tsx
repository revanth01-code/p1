"use client";
import { useRef, useEffect } from "react";
import { create } from "zustand";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, X, ShoppingBag, Trash2 } from "lucide-react";
import { useDemo, getState, stock } from "../demo";
import { money, photo, type Product } from "./products";
type Lines = Record<string, number>;
const storage = "alovia-sample-bag-v1";
export const useBag = create<{
  lines: Lines;
  dialog: HTMLDialogElement | null;
  local: boolean;
}>(() => ({ lines: {}, dialog: null, local: true }));
const key = (p: Product, v: number) => p.slug + "-" + v;
export function change(id: string, n: number) {
  const lines = { ...useBag.getState().lines };
  const item = getState().items.find((p) =>
    p.sizes.some((_, i) => key(p, i) === id),
  );
  if (
    n > 0 &&
    (!item || item.hidden || n > stock(item, Number(id.split("-").pop())))
  ) {
    alert("This quantity is unavailable in demo stock.");
    return;
  }
  if (n > 0) lines[id] = n;
  else delete lines[id];
  useBag.setState({ lines });
  try {
    localStorage.setItem(storage, JSON.stringify(lines));
  } catch {
    useBag.setState({ local: false });
  }
}
export function add(p: Product, v: number, n = 1) {
  const { lines, dialog } = useBag.getState(),
    id = key(p, v);
  change(id, (lines[id] || 0) + n);
  dialog?.showModal();
}
export function Quantity({ n, set }: { n: number; set: (n: number) => void }) {
  return (
    <div className="qty">
      <button
        aria-label="Decrease quantity"
        disabled={n <= 1}
        onClick={() => set(n - 1)}
      >
        <Minus size={15} />
      </button>
      <span aria-live="polite">{n}</span>
      <button aria-label="Increase quantity" onClick={() => set(n + 1)}>
        <Plus size={15} />
      </button>
    </div>
  );
}
export function CartButton() {
  const count = useBag((state) =>
    Object.values(state.lines).reduce((a, b) => a + b, 0),
  );
  return (
    <button
      className="bagBtn"
      aria-label="Open cart"
      onClick={() => useBag.getState().dialog?.showModal()}
    >
      <ShoppingBag size={20} /> <span aria-live="polite">{count}</span>
    </button>
  );
}
export function Contents({ checkout = false }) {
  const { lines, dialog, local } = useBag();
  const products = useDemo().items;
  const total = products.reduce(
    (sum, p) =>
      sum +
      p.prices.reduce((a, price, v) => a + price * (lines[key(p, v)] || 0), 0),
    0,
  );
  const items = products.flatMap((p) =>
    p.sizes.map((size, v) => {
      const id = key(p, v),
        n = lines[id];
      if (!n) return null;
      const amount = p.prices[v] * n;
      return (
        <div className="bagItem" key={id}>
          <Image
            src={photo(p, v)}
            alt=""
            width={78}
            height={108}
            style={{ background: p.surface }}
          />
          <div>
            <Link
              prefetch={false}
              href={
                p.slug.startsWith("local-")
                  ? "/shop/preview?id=" + p.slug
                  : "/shop/" + p.slug
              }
              onClick={() => dialog?.close()}
            >
              {p.name}
            </Link>
            <small>
              {size} ml · {money(p.prices[v])} each
            </small>
            <Quantity n={n} set={(value) => change(id, value)} />
          </div>
          <div>
            {money(amount)}
            <button
              aria-label={"Remove " + p.name + " " + size + " ml"}
              onClick={() => {
                change(id, 0);
                if (dialog?.open) dialog.querySelector("button")?.focus();
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      );
    }),
  );
  return (
    <>
      {!local && (
        <p role="status">
          Storage is unavailable. Your cart lasts for this visit only.
        </p>
      )}
      {total ? (
        <>
          {items}
          <div className="row subtotal" aria-live="polite">
            Subtotal <strong>{money(total)}</strong>
          </div>
          {!checkout && (
            <Link
              prefetch={false}
              className="pill"
              href="/shop/checkout"
              onClick={() => dialog?.close()}
            >
              Preview checkout
            </Link>
          )}
        </>
      ) : (
        <p>Your cart is empty.</p>
      )}
      <Link
        prefetch={false}
        href="/shop#collection"
        className="inline"
        onClick={() => dialog?.close()}
      >
        Continue shopping
      </Link>
    </>
  );
}
export function Drawer() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function sync() {
      const lines: Lines = {};
      try {
        const saved = JSON.parse(localStorage.getItem(storage) || "{}");
        for (const p of getState().items)
          p.sizes.forEach((_, v) => {
            const id = key(p, v),
              n = saved?.[id];
            if (Number.isSafeInteger(n) && n > 0 && n < 1e9) lines[id] = n;
          });
      } catch {
        useBag.setState({ local: false });
      }
      useBag.setState({ dialog: ref.current, lines });
    }
    sync();
    function refresh(e: StorageEvent) {
      if (!e.key || e.key === storage) sync();
    }
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      useBag.setState({ dialog: null });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sampleBag"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <div>
        <div className="row">
          <h2>Your cart</h2>
          <button aria-label="Close cart" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        <p>Demo products and prices only. No payment or delivery.</p>
        <Contents />
        <br />
        <Link
          prefetch={false}
          href="/shop/orders"
          className="inline"
          onClick={() => ref.current?.close()}
        >
          Order history
        </Link>
      </div>
    </dialog>
  );
}
