# Browser data model

There is no database. Values are editable JSON or strings at one origin. The [function index](API.md) identifies actual readers and writers.

| Key                     | Storage        | Shape and retention                                                                                          |
| ----------------------- | -------------- | ------------------------------------------------------------------------------------------------------------ |
| `alovia-sample-bag-v1`  | localStorage   | Object mapping variant ID to quantity. Zustand also holds a transient dialog reference and persistence flag. |
| `alovia-demo-orders-v1` | localStorage   | Array of order snapshots. The most recently saved record moves to the front.                                 |
| `alovia-operations-v1`  | localStorage   | Object with version 1, items, visits, consents, events and settings.                                         |
| `alovia-demo-draft`     | sessionStorage | Current checkout profile, shipping, coupon, method, option and outcome.                                      |
| `alovia-role`           | sessionStorage | String index 0, 1 or 2 for the role preview. Logout removes this selection.                                  |

## Logical relationships

```mermaid
erDiagram
  PROFILE ||--o{ ORDER_RECORD : places
  PROFILE ||--o{ VISIT : requests
  PRODUCT ||--|{ VARIANT : offers
  VARIANT ||--o| BAG_LINE : identifies
  ORDER_RECORD ||--|{ ORDER_ITEM : snapshots
  VARIANT ||--o{ ORDER_ITEM : supplied
  ORDER_RECORD ||--|| PAYMENT : embeds
  ORDER_RECORD o|--o{ ORDER_RECORD : precedes
  VISIT ||--o{ CONSENT_EVENT : references
  VISIT ||--o| APPOINTMENT : projects
  OPERATIONS ||--o{ ACTIVITY : contains
  OPERATIONS ||--|| SETTINGS : stores
  OPERATIONS ||--o{ PRODUCT : contains
  OPERATIONS ||--o{ VISIT : contains
```

These are conceptual entities. Appointment is a view over Visit, and Payment is nested. A historical order can outlive a catalogue edit. Activity is human-readable text with an ID, creation time and read flag. There are no foreign-key constraints.

### Type excerpts

The [checkout model](../components/shop/checkout/model.ts) defines these interfaces. Method is a key of the provider map and Outcome is one of Success, Pending, Failed or Cancelled.

```ts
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
```

From [demo.ts](../components/demo.ts), the mutable catalogue extends the default products.

```ts
export type Item = Product & { stock: number[]; hidden: boolean };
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
```

## Identity and lifecycle

- A product slug and zero-based variant index form a key such as `silk-oil-1`. Prices, sizes and inventory arrays use matching indices. Editing a size changes the meaning of a saved cart slot. Previously submitted items retain their own size, name, image, price and quantity.
- Orders carry a DEMO identifier, timestamps, items, profile index, express flag, coupon, payment with SIM reference and delivery state. Optional fields include reserved, refunded, previous and updated. The optional consultation link in the type does not automatically join orders and consultations. The customer view groups by fictional profile index. Preserve the order of the fixed profile lists.
- REQ, FORM and EV references identify visits, consent events and activity. The identifiers use shortened UUIDs. They are neither globally guaranteed unique nor access tokens. Creation and update times are epoch milliseconds. Slot strings represent browser-local date and time. Preferred keeps the original request time.
- Acceptance or rejection creates a v1.0 event when selected. Skip creates none. Withdrawal adds an event for the same request. The calendar updates one visit in place. Activity can describe earlier slots but is not a complete appointment revision log.
- The rolling example set contains 64 orders, 32 visits and 32 consent events with SEED references. It is generated in memory and kept separate from persisted orders. It can change with the clock. Example tracking on an empty customer browser is also temporary.

## Order lifecycle

```mermaid
stateDiagram-v2
  [*] --> Placed: Success
  [*] --> Hold: Pending
  [*] --> Cancelled: Failed or cancelled
  Hold --> Placed: Simulate approval
  Hold --> Cancelled: Cancel or retry
  Placed --> Confirmed
  Confirmed --> Processing
  Processing --> Shipped
  Shipped --> OutForDelivery
  OutForDelivery --> Delivered
  Placed --> Cancelled
  Confirmed --> Cancelled
  Processing --> Cancelled
  Shipped --> Cancelled
  OutForDelivery --> Cancelled
  Delivered --> [*]
  Cancelled --> [*]
```

Placed means **Order placed**. Hold means **On hold**. Checkout processing is a separate temporary screen. A failed attempt retains its Failed outcome even though delivery is cancelled. A retry writes a new record pointing to the previous ID. A simulated refund flags the successful record and cancels undelivered fulfilment. Delivered orders keep their delivery state. Local handlers control the available actions. The storage writer itself does not enforce a state machine.

## Stock and revenue

A cart and pending attempt reserve nothing. A successful order, including COD, sets reserved. Pending approval checks availability again. Stock is the nonnegative difference between configured baseline and the summed quantity of reserved orders whose delivery is not cancelled. Initial baselines are 40 and 24 per catalogue product except the second Silk Oil size, which starts at four. The editor converts entered availability back to a baseline by adding current reservations. Five or fewer is low. Delivery keeps the deduction. Cancellation or a refund before delivery releases it. A later refund alone does not restock.

Orders count attempt records, including retries. Revenue and average paid order use successful, uncancelled, unrefunded records excluding unpaid COD. EMI and Pay Later successes count their full approved amounts even though customer labels describe plans or deferral. Shipping is included after discounts. Product gross uses historical item prices and quantities before discounts and shipping. No currency conversion occurs.

## Evolution and recovery

The v1 orders array was extended with optional fields. No rewrite or automatic migration runs. An older order lacking reserved does not consume inventory retroactively. Missing keys use empty or catalogue defaults. Invalid drafts fall back to defaults. Bag hydration reads known variants and ignores invalid quantities. Orders and operations validate selected fields, cache snapshots and can switch to memory on parse, version, storage or write failure. This is partial validation. Arbitrarily altered JSON can still break the UI.

Reload after fixing storage to retry persistence. Confirmed reset removes the three application localStorage keys and the current checkout draft, then reloads. Other tabs can retain session state. A custom change signal and native storage events refresh ordinary updates. Writes across stores or tabs are not atomic. Two simultaneous checkouts can race. Different profiles, browsers, protocols, hosts and ports cannot share these records.
