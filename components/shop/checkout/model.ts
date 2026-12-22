import { products, photo, money } from "../products";

export const profiles = [
  "Mira Sample · 14 Demo Gardens, Model Town, Bengaluru · 560001",
  "Aarav Example · 8 Fiction Lane, Sample Park, Pune · 411001",
];
export const methods = {
  UPI: [
    "Google Pay",
    "PhonePe",
    "Paytm",
    "BHIM",
    "Amazon Pay UPI",
    "Other UPI apps",
    "Sample ID · mira@demo",
    "Demo QR",
  ],
  Cards: [
    "Visa credit •••• 0001",
    "Mastercard debit •••• 0002",
    "RuPay debit •••• 0003",
    "American Express credit •••• 0004",
  ],
  "Net banking": [
    "SBI",
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Other bank · Sample Bank",
  ],
  Wallets: ["Paytm Wallet", "Amazon Pay Balance", "Sample Wallet"],
  "Cash on delivery": ["Due on delivery"],
  EMI: ["3 months", "6 months", "12 months"],
  "Pay Later": ["In 14 days", "In 30 days"],
};
export type Method = keyof typeof methods;
export const outcomes = ["Success", "Pending", "Failed", "Cancelled"] as const;
export type Outcome = (typeof outcomes)[number];
export const stages = [
  "Order placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for delivery",
  "Delivered",
] as const;
export type DeliveryStatus = (typeof stages)[number] | "Cancelled" | "On hold";
export interface ProductVariant {
  id: string;
  ml: number;
  price: number;
  image: string;
}
export interface OrderItem extends ProductVariant {
  name: string;
  quantity: number;
}
export interface PaymentSimulation {
  method: Method;
  option: string;
  outcome: Outcome;
  reference: string;
}
export interface ConsultationLink {
  consultationId: string;
  consent?: {
    recordId: string;
    version: string;
    status: "given" | "withdrawn";
  };
}
export interface Order {
  id: string;
  created: number;
  items: OrderItem[];
  profile: number;
  express: boolean;
  coupon: string;
  payment: PaymentSimulation;
  delivery: DeliveryStatus;
  consultation?: ConsultationLink;
}
export type OrderHistory = Order[];
export function cartItems(lines: Record<string, number>): OrderItem[] {
  return products
    .flatMap((p) =>
      p.sizes.map((ml, i) => {
        const id = p.slug + "-" + i;
        return {
          id,
          ml,
          name: p.name,
          price: p.prices[i],
          quantity: lines[id],
          image: photo(p, i),
        };
      }),
    )
    .filter((item) => item.quantity > 0);
}
export function totals({
  items,
  coupon,
  express,
}: Pick<Order, "items" | "express" | "coupon">) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount =
    coupon === "GLOW10"
      ? Math.round(subtotal * 0.1)
      : coupon === "CARE100"
        ? Math.min(100, subtotal)
        : 0;
  const shipping = express ? 149 : 0;
  return {
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
  };
}
export function paymentStatus({ payment: p, delivery }: Order) {
  if (p.outcome === "Failed") return "Failed";
  if (delivery === "Cancelled") return "Cancelled · no charge";
  if (p.outcome !== "Success") return p.outcome;
  if (p.method === "Cash on delivery") return "Due on delivery";
  if (p.method === "Pay Later") return "Deferred";
  if (p.method === "EMI") return "Plan approved";
  return "Paid (simulation)";
}
export function estimate(o: Order) {
  const d = new Date(o.created);
  d.setDate(d.getDate() + (o.express ? 2 : 5));
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function makeOrder(
  data: Pick<Order, "items" | "profile" | "express" | "coupon">,
  method: Method,
  option: string,
  outcome: Outcome,
): Order {
  return {
    ...data,
    id: "DEMO-" + crypto.randomUUID().slice(0, 13).toUpperCase(),
    created: Date.now(),
    delivery:
      outcome === "Success"
        ? "Order placed"
        : outcome === "Pending"
          ? "On hold"
          : "Cancelled",
    payment: {
      method,
      option,
      outcome,
      reference: "SIM-" + crypto.randomUUID().slice(0, 13).toUpperCase(),
    },
  };
}
const storage = "alovia-demo-orders-v1";
let memory: OrderHistory = [];
let offline = false;
export function readHistory(): OrderHistory {
  if (!offline)
    try {
      const records = JSON.parse(localStorage.getItem(storage) || "[]");
      if (
        !Array.isArray(records) ||
        !records.every(
          (o) =>
            Array.isArray(o?.items) && o.payment && typeof o.id === "string",
        )
      )
        throw Error();
      memory = records;
    } catch {
      offline = true;
    }
  return memory;
}
export function saveOrder(order: Order) {
  const records = readHistory();
  memory = [order, ...records.filter((o) => o.id !== order.id)];
  if (!offline)
    try {
      localStorage.setItem(storage, JSON.stringify(memory));
    } catch {
      offline = true;
    }
  return !offline;
}
export function storageUnavailable() {
  return offline;
}
export function invoice(o: Order) {
  const t = totals(o);
  return [
    "DEMONSTRATION — NOT A REAL TRANSACTION",
    "Alovia / Sample invoice",
    o.id,
    new Date(o.created).toLocaleDateString("en-IN"),
    o.payment.reference,
    o.payment.method + " · " + o.payment.option,
    paymentStatus(o),
    "",
    ...o.items.map(
      (i) =>
        i.name +
        " " +
        i.ml +
        " ml × " +
        i.quantity +
        "   " +
        money(i.price * i.quantity),
    ),
    "",
    "Subtotal " + money(t.subtotal),
    "Discount " + money(t.discount),
    "Shipping " + money(t.shipping),
    "Total " + money(t.total),
    "DEMONSTRATION — NOT A REAL TRANSACTION",
  ].join("\n");
}
