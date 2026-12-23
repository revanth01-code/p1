"use client";
import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Package,
  Boxes,
  HeartPulse,
  CalendarDays,
  ClipboardCheck,
  Users,
  ChartColumn,
  History,
  Settings,
  Bell,
  Search,
  PanelLeft,
  Moon,
  Sun,
  Flower2,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import {
  useDemo,
  useOrders,
  day,
  stock,
  edit,
  uid,
  unavailable,
} from "../../components/demo";
import { photo } from "../../components/shop/products";
import { totals } from "../../components/shop/checkout/model";
import { modules, names } from "./routes";
import {
  examples,
  offset,
  people,
  seed,
  status,
  revenue,
  csv,
  download,
} from "./data";
import { Charts } from "./Charts";
import { Booking, Fulfil, Calendar, ProductForm } from "./Actions";
import "./admin.css";

const icons = [
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Package,
  Boxes,
  HeartPulse,
  CalendarDays,
  ClipboardCheck,
  Users,
  ChartColumn,
  History,
  Settings,
];
const roles = ["Administrator", "Order Manager", "Consultation Coordinator"];
const accounts = ["Anya Demo", "Leo Example", "Jo Sample"];
const allows = (r: number, m: string) =>
  r === 0 ||
  (r === 1
    ? ["orders", "payments", "products", "inventory"]
    : ["consultations", "calendar", "consent"]
  ).includes(m);
function subscribe(f: () => void) {
  window.addEventListener("rolechange", f);
  return () => window.removeEventListener("rolechange", f);
}
function session() {
  try {
    return sessionStorage.getItem("alovia-role") || "";
  } catch {
    return "";
  }
}
function useEnter() {
  const router = useRouter();
  return function enter(r: number, target: string) {
    try {
      if (r < 0) sessionStorage.removeItem("alovia-role");
      else sessionStorage.setItem("alovia-role", String(r));
    } catch {
      return alert("Enable session storage for the demo.");
    }
    window.dispatchEvent(new Event("rolechange"));
    router.replace(
      "/admin" +
        (r < 0
          ? ""
          : "/" +
            (allows(r, target)
              ? target
              : r === 1
                ? "orders"
                : "consultations")),
    );
  };
}
export default function Dashboard({ tab }: { tab: string }) {
  const enter = useEnter();
  const role = useSyncExternalStore(subscribe, session, () => "-1");
  if (role === "-1") return <div className="ops">Loading workspace…</div>;
  if (tab === "access" || !role || !allows(+role, tab))
    return (
      <div className="ops gate">
        <section>
          <Flower2 size={40} />
          <h1>Alovia workspace</h1>
          <p>
            Choose a fictional profile to preview the company dashboard. This is
            a local simulation without secure authentication or authorization.
          </p>
          {roles.map((x, i) => (
            <button
              key={x}
              onClick={() => enter(i, tab === "access" ? "overview" : tab)}
            >
              {x}
              <small>{accounts[i]} →</small>
            </button>
          ))}
          <Link href="/" prefetch={false}>
            ← Return to healthcare
          </Link>
        </section>
      </div>
    );
  return <Workspace key={tab} tab={tab} role={+role} />;
}
function Modal({
  children,
  title,
  close,
}: {
  children: ReactNode;
  title: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <div className="flex">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
type Row = {
  id: string;
  fields: Record<string, string>;
  time: number;
  kind: string;
  image?: string;
};
function Workspace({ tab, role }: { tab: string; role: number }) {
  const enter = useEnter();
  const s = useDemo(),
    prefs = s.settings,
    real = useOrders();
  const [now, tick] = useState(() => new Date()),
    samples = useMemo(() => examples(now), [now]);
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  const [panel, open] = useState(""),
    [compact, collapse] = useState(false),
    [message, say] = useState(""),
    [source, choose] = useState("All data"),
    [range, period] = useState("30"),
    [start, begin] = useState(day(offset(now, -29))),
    [end, finish] = useState(day(now)),
    [query, search] = useState(""),
    [global, find] = useState(""),
    [filters, filter] = useState<Record<string, string>>({}),
    [sort, orderBy] = useState(""),
    [desc, reverse] = useState(false),
    [page, jump] = useState(0),
    [report, change] = useState("sales");
  const [printing, printMode] = useState(false);
  useEffect(() => {
    const before = () => printMode(true),
      after = () => printMode(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  useEffect(() => {
    if (message) {
      const id = setTimeout(() => say(""), 3500);
      return () => clearTimeout(id);
    }
  }, [message]);
  function done(text: string) {
    open("");
    say(
      unavailable()
        ? "Browser storage unavailable. Changes may be temporary."
        : text,
    );
  }
  function reset() {
    jump(0);
    filter({});
    search("");
    orderBy("");
  }
  const kind = tab === "reports" ? report : tab,
    overview = tab === "overview" || tab === "reports",
    index = modules.indexOf(tab);
  const from = range === "custom" ? start : day(offset(now, 1 - Number(range))),
    to = range === "custom" ? end : day(now);
  const inRange = (x: { created: number }) => {
    const d = day(new Date(x.created));
    return d >= from && d <= to;
  };
  function mix<T>(a: T[], b: T[]) {
    return source === "Browser only"
      ? a
      : source === "Seed only"
        ? b
        : [...a, ...b];
  }
  const all = mix(real, samples.orders),
    requests = mix(s.visits, samples.visits),
    forms = mix(s.consents, samples.consents);
  const orders = all.filter(inRange),
    visits = requests.filter(inRange);
  const cash = (n: number) =>
    (prefs.code ? "INR " : "₹") + n.toLocaleString("en-IN");
  const date = (n: number) =>
    prefs.iso
      ? day(new Date(n)) + " " + new Date(n).toTimeString().slice(0, 5)
      : new Date(n).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        });
  const rows: Row[] = [];
  function row(
    kind: string,
    id: string,
    time: number,
    fields: Record<string, string>,
    image?: string,
  ) {
    rows.push({ kind, id, time, fields, image });
  }
  for (const o of all) {
    const fields = {
      Order: o.id,
      Customer: people[o.profile],
      Date: date(o.created),
      Method: o.payment.method,
      Payment: status(o),
      Total: cash(totals(o).total),
      Delivery: o.delivery,
    };
    row("orders", o.id, o.created, {
      ...fields,
      Products: o.items
        .map((x) => x.name + " " + x.ml + " ml × " + x.quantity)
        .join(", "),
    });
    row("payments", o.payment.reference, o.created, {
      Transaction: o.payment.reference,
      ...fields,
      Provider: o.payment.option,
    });
    if (status(o) === "Successful") row("sales", o.id, o.created, fields);
  }
  for (const v of requests)
    row("consultations", v.id, v.created, {
      Request: v.id,
      Customer: people[v.profile],
      Service: v.service,
      Treatment: v.treatment,
      Status: v.status,
      Appointment: v.slot.replace("T", " "),
      Coordinator: v.owner,
      Preferred: v.preferred.replace("T", " "),
      Created: date(v.created),
    });
  for (const f of forms)
    row("consent", f.id, f.created, {
      Reference: f.id,
      Consultation: f.visit,
      Status: f.status,
      Version: f.version,
      Date: date(f.created),
    });
  let low = 0;
  for (const p of s.items) {
    const stockList = p.stock.map((_, i) => stock(p, i, real));
    const fields = {
      Product: p.name,
      Category: p.category,
      Visibility: p.hidden ? "Archived" : "Active",
    };
    row(
      "products",
      p.slug,
      0,
      {
        ...fields,
        Variants: p.sizes
          .map((n, i) => n + " ml · " + cash(p.prices[i]))
          .join(" / "),
        Available: stockList.join(" / "),
      },
      photo(p),
    );
    stockList.forEach((n, i) => {
      if (n <= 5 && !p.hidden) low++;
      row(
        "inventory",
        p.slug + "-" + i,
        0,
        {
          ...fields,
          Size: p.sizes[i] + " ml",
          Stock: String(n),
          Status: n <= 5 ? "Low stock" : "In stock",
          Price: cash(p.prices[i]),
        },
        photo(p, i),
      );
    });
    const sold = orders
      .filter((o) => status(o) === "Successful")
      .flatMap((o) => o.items)
      .filter((x) => x.id.startsWith(p.slug + "-"));
    row("performance", p.slug, 0, {
      ...fields,
      Units: String(sold.reduce((a, x) => a + x.quantity, 0)),
      Gross: cash(sold.reduce((a, x) => a + x.quantity * x.price, 0)),
    });
  }
  people.forEach((Customer, i) => {
    const a = all.filter((o) => o.profile === i),
      b = requests.filter((v) => v.profile === i),
      time = Math.max(
        ...[...a, ...b].map((x) => x.updated || x.created),
        ...forms
          .filter((f) => b.some((v) => v.id === f.visit))
          .map((f) => f.created),
      );
    if (time > 0)
      row("customers", "C00" + i, time, {
        ID: "C00" + i,
        Customer,
        Orders: String(a.length),
        Consultations: String(b.length),
        Paid: cash(revenue(a)),
        Latest: date(time),
        Group: a.length && b.length ? "Both" : a.length ? "Shop" : "Care",
      });
  });
  s.events.forEach((x) =>
    row("activity", x.id, x.created, {
      Activity: x.text,
      Time: date(x.created),
      Status: x.read ? "Read" : "Unread",
    }),
  );
  const target = kind === "calendar" ? "consultations" : kind;
  const list = rows.filter((r) => r.kind === target);
  const match = (r: Row, q: string) =>
    [r.id, ...Object.values(r.fields)]
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase());
  const visible = list.filter(
    (r) =>
      (!r.time || kind === "calendar" || inRange({ created: r.time })) &&
      match(r, query) &&
      Object.entries(filters).every(([k, v]) => !v || r.fields[k] === v),
  );
  if (sort)
    visible.sort(
      (a, b) =>
        (["Latest", "Date", "Time", "Created"].includes(sort)
          ? a.time - b.time
          : a.fields[sort]
              .replaceAll(",", "")
              .localeCompare(b.fields[sort].replaceAll(",", ""), "en", {
                numeric: true,
              })) * (desc ? -1 : 1),
    );
  const columns = Object.keys(list[0]?.fields || {}),
    unread = s.events.filter((x) => !x.read).length;
  const last = Math.max(0, Math.ceil(visible.length / 8) - 1),
    current = Math.min(page, last);
  const selected =
    rows.find((r) => r.id === panel && r.kind === target) ||
    rows.find((r) => r.id === panel);
  const o = all.find((x) => x.id === panel || x.payment.reference === panel),
    v = requests.find((x) => x.id === panel),
    f = forms.find((x) => x.id === panel);
  const item = s.items.find(
    (p) =>
      p.slug === panel || p.sizes.some((_, i) => p.slug + "-" + i === panel),
  );
  const profile = people.indexOf(selected?.fields.Customer || "");
  const setPrefs = (patch: Partial<typeof prefs>) =>
    edit((s) => Object.assign(s.settings, patch));
  const nav = (
    <>
      <div className="word">
        <Flower2 />
        <b>Alovia</b>
      </div>
      {modules.map((m, i) => {
        const Icon = icons[i];
        return allows(role, m) ? (
          <Link
            prefetch={false}
            title={names[i]}
            aria-current={tab === m ? "page" : undefined}
            key={m}
            href={"/admin/" + m}
          >
            <Icon />
            <span>{names[i]}</span>
            {m === "inventory" && low > 0 && <b>{low}</b>}
          </Link>
        ) : null;
      })}
      <Link href="/shop" prefetch={false}>
        <ShoppingBag />
        <span>View shop ↗</span>
      </Link>
      <button onClick={() => enter(-1, "")}>
        <LogOut />
        <span>Log out</span>
      </button>
    </>
  );
  const toggle = () => setPrefs({ dark: !prefs.dark });
  const activity = (
    <>
      {s.events.slice(0, 8).map((x) => (
        <button
          className="event"
          key={x.id}
          onClick={() =>
            edit((s) => {
              const event = s.events.find((e) => e.id === x.id);
              if (event) event.read = true;
            })
          }
        >
          {!x.read && "● "}
          {x.text}
          <small>{date(x.created)}</small>
        </button>
      ))}
      {!s.events.length && (
        <p>No browser activity yet. Try checkout or submit a sample request.</p>
      )}
    </>
  );
  return (
    <div
      className={
        "ops " + (prefs.dark ? "dark " : "") + (compact ? "compact" : "")
      }
    >
      <aside>{nav}</aside>
      <div className="workspace">
        <div className="top">
          <button
            className="desktop"
            aria-label="Toggle sidebar"
            onClick={() => collapse(!compact)}
          >
            <PanelLeft />
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => open("Navigation")}
          >
            <Menu />
          </button>
          <b className="mobile logo">Alovia</b>
          <span>
            {prefs.company}　/　{names[index]}
          </span>
          <button
            className="search"
            onClick={() => open("Search")}
            aria-label="Global search"
          >
            <Search />
            <span>Search workspace</span>
          </button>
          <button aria-label="Switch theme" onClick={toggle}>
            {prefs.dark ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label={"Notifications " + unread}
            onClick={() => open("Notifications")}
          >
            <Bell />
            {!!unread && <b>{unread}</b>}
          </button>
          <button
            className="avatar"
            aria-label="Profile"
            onClick={() => open("Profile")}
          >
            {(role ? accounts[role] : prefs.alias).slice(0, 1)}
          </button>
        </div>
        <div className="canvas">
          <div className="flex">
            <div>
              <small className="kicker">
                DEMO WORKSPACE　 /　 {roles[role]}
              </small>
              <h1>{names[index]}</h1>
            </div>
            <div className="tools">
              {!["products", "inventory", "activity", "settings"].includes(
                tab,
              ) && (
                <select
                  aria-label="Record source"
                  value={source}
                  onChange={(e) => {
                    choose(e.target.value);
                    reset();
                  }}
                >
                  <option>All data</option>
                  <option>Browser only</option>
                  <option>Seed only</option>
                </select>
              )}
              {!["calendar", "products", "inventory", "settings"].includes(
                tab,
              ) && (
                <>
                  <select
                    aria-label="Date range"
                    value={range}
                    onChange={(e) => {
                      period(e.target.value);
                      jump(0);
                    }}
                  >
                    <option value="1">Today</option>
                    <option value="7">Last 7 days</option>
                    <option value="30">Last 30 days</option>
                    <option value="custom">Custom dates</option>
                  </select>
                  {range === "custom" && (
                    <>
                      <input
                        aria-label="From"
                        type="date"
                        max={end}
                        value={start}
                        onChange={(e) =>
                          e.target.value && begin(e.target.value)
                        }
                      />
                      <input
                        aria-label="To"
                        type="date"
                        min={start}
                        value={end}
                        onChange={(e) =>
                          e.target.value && finish(e.target.value)
                        }
                      />
                    </>
                  )}
                </>
              )}
              {tab === "products" && (
                <button className="primary" onClick={() => open("Add product")}>
                  + Add product
                </button>
              )}
            </div>
          </div>
          {unavailable() && (
            <p role="alert">
              Storage unreadable. Temporary mode preserves the original data.
            </p>
          )}
          <p className="note">
            Local demo ·{" "}
            {["products", "inventory", "settings", "activity"].includes(tab)
              ? "This browser only"
              : source === "All data"
                ? "SEED examples + browser records."
                : source}{" "}
            {overview && "Stock is current."}
          </p>
          {overview && (
            <Charts
              {...{ orders, visits, from, to, now, cash, low }}
              active={s.items.filter((p) => !p.hidden).length}
              consents={forms.filter(inRange).length}
            />
          )}
          {tab === "overview" ? (
            <section>
              <h2>Recent activity</h2>
              {activity}
            </section>
          ) : tab === "settings" ? (
            <section>
              <h2>Workspace preferences</h2>
              <label>
                Company display name
                <input
                  value={prefs.company}
                  maxLength={40}
                  onChange={(e) => setPrefs({ company: e.target.value })}
                />
              </label>
              <label>
                Demo administrator
                <select
                  value={prefs.alias}
                  onChange={(e) => setPrefs({ alias: e.target.value })}
                >
                  {accounts.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                Sample business hours
                <select
                  value={prefs.hours}
                  onChange={(e) => setPrefs({ hours: e.target.value })}
                >
                  <option>09–18</option>
                  <option>08–16</option>
                  <option>10–19</option>
                </select>
              </label>
              {(["dark", "alerts", "iso", "code"] as const).map((k, i) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={prefs[k]}
                    onChange={() => setPrefs({ [k]: !prefs[k] })}
                  />
                  {
                    [
                      "Dark theme",
                      "Notify for new activity",
                      "ISO dates",
                      "Display INR instead of ₹",
                    ][i]
                  }
                </label>
              ))}
              <button onClick={() => open("Reset browser data")}>
                Reset demonstration data…
              </button>
            </section>
          ) : (
            <>
              <section>
                {tab === "reports" && (
                  <div className="tools">
                    <select
                      aria-label="Report"
                      value={report}
                      onChange={(e) => {
                        change(e.target.value);
                        reset();
                      }}
                    >
                      {[
                        "sales",
                        "orders",
                        "payments",
                        "performance",
                        "consultations",
                        "inventory",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        download(
                          "demo-" + report + ".csv",
                          csv([
                            columns,
                            ...visible.map((r) => Object.values(r.fields)),
                          ]),
                        )
                      }
                    >
                      Export CSV
                    </button>
                    <button onClick={() => window.print()}>Print report</button>
                  </div>
                )}
                <div className="tools">
                  <input
                    type="search"
                    aria-label="Search records"
                    placeholder="Search records…"
                    value={query}
                    onChange={(e) => {
                      search(e.target.value);
                      jump(0);
                    }}
                  />
                  {columns
                    .filter((k) =>
                      [
                        "Payment",
                        "Status",
                        "Delivery",
                        "Service",
                        "Method",
                        "Provider",
                        "Visibility",
                        "Category",
                        "Group",
                      ].includes(k),
                    )
                    .map((k) => (
                      <select
                        key={k}
                        aria-label={k}
                        value={filters[k] || ""}
                        onChange={(e) => {
                          filter({ ...filters, [k]: e.target.value });
                          jump(0);
                        }}
                      >
                        <option value="">{k} · All</option>
                        {Array.from(new Set(list.map((r) => r.fields[k]))).map(
                          (x) => (
                            <option key={x}>{x}</option>
                          ),
                        )}
                      </select>
                    ))}
                  <button onClick={reset}>Clear</button>
                </div>
                {kind === "calendar" ? (
                  <Calendar
                    now={now}
                    visits={requests.filter((x) =>
                      visible.some((r) => r.id === x.id),
                    )}
                    open={open}
                  />
                ) : !visible.length ? (
                  <p>
                    No matching records. Try another range or clear filters.
                  </p>
                ) : (
                  <>
                    <div className="scroll" tabIndex={0}>
                      <table>
                        <thead>
                          <tr>
                            {columns.map((k) => (
                              <th key={k}>
                                <button
                                  onClick={() => {
                                    reverse(sort === k && !desc);
                                    orderBy(k);
                                  }}
                                >
                                  {k} {sort === k ? (desc ? "↓" : "↑") : "↕"}
                                </button>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(printing
                            ? visible
                            : visible.slice(current * 8, current * 8 + 8)
                          ).map((r) => (
                            <tr key={r.id}>
                              {Object.entries(r.fields).map(([k, x], j) => (
                                <td key={k}>
                                  {!j ? (
                                    <button
                                      className="detail"
                                      onClick={() => open(r.id)}
                                    >
                                      {r.image && (
                                        <Image
                                          width={42}
                                          height={48}
                                          alt=""
                                          src={r.image}
                                        />
                                      )}
                                      {x}
                                    </button>
                                  ) : [
                                      "Status",
                                      "Delivery",
                                      "Payment",
                                      "Visibility",
                                    ].includes(k) ? (
                                    <span className="badge" data-value={x}>
                                      {x}
                                    </span>
                                  ) : (
                                    x
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex">
                      <small>
                        {visible.length} results · Page {current + 1} of{" "}
                        {last + 1}
                      </small>
                      <div>
                        <button
                          disabled={!current}
                          onClick={() => jump(current - 1)}
                        >
                          Previous
                        </button>
                        <button
                          disabled={current === last}
                          onClick={() => jump(current + 1)}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </section>
            </>
          )}
        </div>
      </div>
      {message && <div role="status">{message}</div>}
      {panel && (
        <Modal
          key={panel}
          title={selected ? selected.id : panel}
          close={() => open("")}
        >
          {panel === "Navigation" ? (
            <nav>{nav}</nav>
          ) : panel === "Profile" ? (
            <>
              <h3>{role ? accounts[role] : prefs.alias}</h3>
              {roles[role]} · Demo only
              <button onClick={() => enter(-1, "")}>Log out</button>
            </>
          ) : panel === "Search" ? (
            <>
              <input
                type="search"
                aria-label="Search workspace"
                value={global}
                onChange={(e) => find(e.target.value)}
              />
              {rows
                .filter((r) => allows(role, r.kind) && match(r, global))
                .slice(0, 20)
                .map((r) => (
                  <button
                    className="event"
                    key={r.kind + r.id}
                    onClick={() => open(r.id)}
                  >
                    {r.kind} · {Object.values(r.fields).slice(0, 3).join(" · ")}
                  </button>
                ))}
            </>
          ) : panel === "Notifications" ? (
            <>
              <button
                onClick={() =>
                  edit((s) => s.events.forEach((e) => (e.read = true)))
                }
              >
                Mark all read
              </button>
              {activity}
            </>
          ) : panel === "Reset browser data" ? (
            <>
              <p>
                Delete this origin’s demo orders, cart, products, settings,
                consultations, consent events and activity? This cannot be
                undone.
              </p>
              <button
                onClick={() => {
                  for (const k of [
                    "alovia-operations-v1",
                    "alovia-demo-orders-v1",
                    "alovia-sample-bag-v1",
                  ])
                    localStorage.removeItem(k);
                  sessionStorage.removeItem("alovia-demo-draft");
                  location.reload();
                }}
              >
                Confirm permanent reset
              </button>
            </>
          ) : item || panel === "Add product" ? (
            <ProductForm item={item} done={done} />
          ) : (
            <>
              {selected &&
                Object.entries(selected.fields).map(([k, x]) => (
                  <p key={k}>
                    <b>{k}</b>　{x}
                  </p>
                ))}
              {o && <Fulfil o={o} orders={all} done={done} />}
              {v && <Booking v={v} done={done} />}
              {f && (
                <>
                  <h3>Demo events · No medical validity</h3>
                  {forms
                    .filter((x) => x.visit === f.visit)
                    .map((x) => (
                      <p key={x.id}>
                        {x.id} · {x.status} · {date(x.created)}
                      </p>
                    ))}
                  {!seed(f.id) &&
                    f.status === "Accepted" &&
                    !forms.some(
                      (x) => x.visit === f.visit && x.status === "Withdrawn",
                    ) && (
                      <button
                        onClick={() => {
                          edit((s) => {
                            if (
                              s.consents.some(
                                (x) =>
                                  x.visit === f.visit &&
                                  x.status === "Withdrawn",
                              )
                            )
                              return;
                            s.consents.unshift({
                              ...f,
                              id: uid("FORM"),
                              created: Date.now(),
                              status: "Withdrawn",
                            });
                          }, "Consent withdrawn · " + f.visit);
                          done("Withdrawal recorded");
                        }}
                      >
                        Withdraw sample consent
                      </button>
                    )}
                </>
              )}
              {selected?.kind === "customers" && (
                <>
                  {all
                    .filter((x) => x.profile === profile)
                    .map((x) => (
                      <button key={x.id} onClick={() => open(x.id)}>
                        {x.id} · {x.delivery}
                      </button>
                    ))}
                  {requests
                    .filter((x) => x.profile === profile)
                    .map((x) => (
                      <button key={x.id} onClick={() => open(x.id)}>
                        {x.id} · {x.slot} · {x.status}
                      </button>
                    ))}
                </>
              )}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
