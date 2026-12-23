import { useSyncExternalStore } from "react";
import { products, type Product } from "./shop/products";
import {
  readHistory,
  type Order,
  storageUnavailable,
} from "./shop/checkout/model";
export type Visit = {
  updated?: number;
  id: string;
  created: number;
  profile: number;
  service: string;
  treatment: string;
  slot: string;
  owner: string;
  status: "Requested" | "Confirmed" | "Completed" | "Cancelled";
  preferred: string;
};
export type Consent = {
  id: string;
  visit: string;
  created: number;
  status: "Accepted" | "Rejected" | "Withdrawn";
  version: string;
};
export type Item = Product & { stock: number[]; hidden: boolean };
type EventRow = { created: number; text: string; id: string; read: boolean };
export const defaults = {
  company: "Alovia Healthcare",
  dark: false,
  alerts: true,
  iso: false,
  code: false,
  hours: "09–18",
  alias: "Anya Demo",
};
type State = {
  version: 1;
  items: Item[];
  visits: Visit[];
  consents: Consent[];
  events: EventRow[];
  settings: typeof defaults;
};
const initial: State = {
  version: 1,
  items: products.map((p, i) => ({
    ...p,
    stock: [40, i === 1 ? 4 : 24],
    hidden: false,
  })),
  visits: [],
  consents: [],
  events: [],
  settings: defaults,
};
const key = "alovia-operations-v1";
let failed = false,
  memory = initial,
  raw: string | null = null;
export function getState() {
  if (typeof window === "undefined") return initial;
  if (!failed)
    try {
      const value = localStorage.getItem(key);
      if (value !== raw) {
        const s = value ? JSON.parse(value) : initial;
        if (
          s.version !== 1 ||
          !s.items?.length ||
          !s.items.every(
            (p: Item) =>
              typeof p?.name === "string" &&
              typeof p.slug === "string" &&
              typeof p.category === "string" &&
              Array.isArray(p.prices) &&
              p.prices.every(Number.isSafeInteger) &&
              p.stock?.length === 2 &&
              Array.isArray(p.stock) &&
              p.stock.every(Number.isSafeInteger) &&
              Array.isArray(p.sizes) &&
              p.sizes.length === p.prices.length &&
              p.sizes.length === p.stock.length,
          ) ||
          ![s.events, s.visits, s.consents].every(
            (a) =>
              Array.isArray(a) &&
              a.every(
                (x) => typeof x?.id === "string" && Number.isFinite(x.created),
              ),
          ) ||
          !s.visits.every(
            (v: Visit) =>
              typeof v.slot === "string" &&
              typeof v.preferred === "string" &&
              typeof v.service === "string" &&
              Number.isFinite(Date.parse(v.slot)),
          ) ||
          !s.events.every((x: EventRow) => typeof x.text === "string") ||
          typeof s.settings?.alias !== "string" ||
          typeof s.settings?.company !== "string"
        )
          throw Error();
        memory = s;
        raw = value;
      }
    } catch {
      failed = true;
    }
  return memory;
}
export function unavailable() {
  return failed || storageUnavailable();
}
export function uid(prefix: string) {
  return prefix + "-" + crypto.randomUUID().slice(0, 10).toUpperCase();
}
export function edit(fn: (s: State) => void, text = "") {
  const s = structuredClone(getState());
  fn(s);
  if (text)
    s.events.unshift({
      created: Date.now(),
      text,
      id: uid("EV"),
      read: !s.settings.alerts,
    });
  memory = s;
  if (!failed)
    try {
      raw = JSON.stringify(s);
      localStorage.setItem(key, raw);
    } catch {
      failed = true;
    }
  window.dispatchEvent(new Event("alovia"));
}
export function stock(p: Item, i: number, orders = readHistory()) {
  return Math.max(
    0,
    p.stock[i] -
      orders.reduce(
        (n, o) =>
          n +
          (o.reserved && o.delivery !== "Cancelled"
            ? o.items.find((x) => x.id === p.slug + "-" + i)?.quantity || 0
            : 0),
        0,
      ),
  );
}
export function available(items: Order["items"]) {
  const orders = readHistory();
  return items.every((x) =>
    getState().items.some(
      (p) =>
        !p.hidden &&
        p.sizes.some(
          (ml, i) =>
            p.slug + "-" + i === x.id &&
            x.price === p.prices[i] &&
            ml === x.ml &&
            stock(p, i, orders) >= x.quantity,
        ),
    ),
  );
}
export function recordOrder(o: Order, action: string) {
  const low = getState().items.flatMap((p) =>
    p.sizes.flatMap((ml, i) =>
      o.items.some((x) => x.id === p.slug + "-" + i) && stock(p, i) <= 5
        ? [p.name + " " + ml + " ml"]
        : [],
    ),
  );
  edit(
    () => {},
    action +
      " · " +
      o.id +
      (low.length ? " · Low stock " + low.join(", ") : ""),
  );
}
function subscribe(f: () => void) {
  window.addEventListener("storage", f);
  window.addEventListener("alovia", f);
  return () => {
    window.removeEventListener("storage", f);
    window.removeEventListener("alovia", f);
  };
}
export function useDemo() {
  return useSyncExternalStore(subscribe, getState, () => initial);
}
export function useOrders() {
  return useSyncExternalStore(subscribe, readHistory, () => empty);
}
const empty: Order[] = [];
export function day(d = new Date()) {
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function request(
  service: string,
  treatment: string,
  slot: string,
  choice: string,
  profile: number,
) {
  const id = uid("REQ"),
    created = Date.now();
  edit((s) => {
    s.visits.unshift({
      id,
      created,
      service,
      treatment,
      slot,
      preferred: slot,
      profile,
      owner: "Unassigned",
      status: "Requested",
    });
    if (choice)
      s.consents.unshift({
        id: uid("FORM"),
        visit: id,
        created,
        status: choice === "Accepted" ? "Accepted" : "Rejected",
        version: "1.0",
      });
  }, "New consultation · " + id);
  return id;
}
