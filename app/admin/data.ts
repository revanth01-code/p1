import { day, type Visit, type Consent } from "../../components/demo";
import {
  cartItems,
  methods,
  totals,
  type Method,
  type Order,
} from "../../components/shop/checkout/model";
export const people = [
  "Mira Sample",
  "Aarav Example",
  "Sample Visitor",
  "Nila Demo",
  "Ray Sample",
  "Tara Example",
];
export const services = [
  "Slimming",
  "Skin",
  "Hair",
  "Laser",
  "Ayurveda",
  "Physiotherapy",
];
export const owners = ["Asha Demo", "Jo Sample", "Dev Example"];
export const seed = (id: string) => id.startsWith("SEED");
export function offset(d: Date, n: number) {
  const t = new Date(d);
  t.setDate(d.getDate() + n);
  return t;
}
export function examples(now: Date) {
  const orders: Order[] = [],
    visits: Visit[] = [],
    consents: Consent[] = [];
  for (let i = 0; i < 64; i++) {
    const created = +offset(now, -Math.floor((i * 29) / 64)),
      method = (Object.keys(methods) as Method[])[(i % 11) % 7],
      outcome =
        i % 13 === 3
          ? "Failed"
          : i % 9 === 2
            ? "Pending"
            : i % 17 === 4
              ? "Cancelled"
              : "Success";
    orders.push({
      created,
      id: "SEED-O" + (800 - i),
      profile: i % 6,
      items: cartItems({
        [["dewdrop-serum", "silk-oil", "dusk-milk"][(i % 5) % 3] +
        "-" +
        (i % 2)]: 1 + (i % 4),
      }),
      payment: {
        method,
        option: methods[method][0],
        reference: "SEED-T" + (800 - i),
        outcome,
      },
      delivery:
        outcome === "Pending"
          ? "On hold"
          : outcome !== "Success"
            ? "Cancelled"
            : i < 5
              ? "Processing"
              : "Delivered",
      coupon: "",
      express: false,
    });
    if (i % 2 === 0) {
      const id = "SEED-R" + i,
        slot = day(offset(now, 6 - i / 2)) + "T" + (10 + (i % 7)) + ":00",
        service = services[((i / 2) % 9) % 6];
      visits.push({
        created,
        id,
        slot,
        preferred: slot,
        profile: (i / 2) % 6,
        service,
        treatment: service + " overview",
        status: i < 12 ? "Confirmed" : "Completed",
        owner: owners[i % 3],
      });
      consents.push({
        created,
        id: "SEED-C" + i,
        visit: id,
        version: "1.0",
        status: i % 10 ? "Accepted" : "Rejected",
      });
    }
  }
  return { orders, visits, consents };
}
export function status(o: Order) {
  return o.refunded
    ? "Refunded"
    : o.payment.outcome === "Failed"
      ? "Failed"
      : o.delivery === "Cancelled"
        ? "Cancelled"
        : o.payment.outcome !== "Success"
          ? o.payment.outcome
          : o.payment.method === "Cash on delivery"
            ? "Unpaid COD"
            : "Successful";
}
export const revenue = (orders: Order[]) =>
  orders.reduce(
    (n, o) => n + (status(o) === "Successful" ? totals(o).total : 0),
    0,
  );
export function download(file: string, data: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], {
      type: file.endsWith("csv") ? "text/csv" : "text/plain",
    }),
  );
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function csv(rows: string[][]) {
  return (
    "\ufeff" +
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              (/^[\s\u0000-\u001f]*[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
