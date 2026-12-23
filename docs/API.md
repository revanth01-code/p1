# Interfaces and browser services

## A. Implemented server endpoints

**Zero backend REST endpoints.** The application exports static pages. There are no application route handlers, Pages API files, authentication middleware, remote payment calls or database clients. Static page payloads, fonts, models, textures, scripts and navigation requests are resources. The Node preview serves built files for local review. The Playwright fixture intercepts requests for tests. Neither implements a business API.

## B. Original website evidence

**Zero verified original API endpoints.** The historical audit's endpoint inventory contains one search-index candidate (C01). There was no observed HTTP response, request trigger, method, schema or integration. The original certificate failed validation during that audit. Recovered navigation links, review labels and a payment form do not establish an API contract. No original site integration is used. See [evidence limitations](CHALLENGES.md).

## C. Browser-local interfaces

The following **30 entries** count named functions and hooks once, including derived calculations, internal operations and adapters. This is a maintenance index, not a collection of network endpoints. Some writes are inline component handlers. They are described separately to avoid inventing repository functions.

| Key | Source                                                   | Principal routes                                                |
| --- | -------------------------------------------------------- | --------------------------------------------------------------- |
| D   | [demo.ts](../components/demo.ts)                         | /, /shop and /admin modules                                     |
| B   | [Bag.tsx](../components/shop/Bag.tsx)                    | /shop and descendants                                           |
| M   | [model.ts](../components/shop/checkout/model.ts)         | /shop/checkout, /shop/orders, /admin/orders and /admin/payments |
| C   | [Checkout.tsx](../components/shop/checkout/Checkout.tsx) | /shop/checkout                                                  |
| A   | [Actions.tsx](../app/admin/Actions.tsx)                  | /admin/orders, payments, consultations and calendar             |
| R   | [data.ts](../app/admin/data.ts)                          | /admin/overview, reports, payments and customers                |
| W   | [Dashboard.tsx](../app/admin/Dashboard.tsx)              | /admin and nested modules                                       |

Storage names below refer to the [schema and key map](DATA-MODELS.md). A pure function uses its arguments without writing storage. UI functions are scoped to their parent components. Inputs shown with a default are optional.

| #   | Source and callable    | Input → result                                                   | Data, validation and purpose                                                                                                                                         |
| --- | ---------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | D `getState`           | () → State                                                       | Read cached operations or defaults. Check version, arrays and selected fields. Preserve unreadable original on failure.                                              |
| 2   | D `edit`               | (mutator, text = "") → void                                      | Clone state, apply caller rules, optionally append activity, write operations and signal listeners.                                                                  |
| 3   | D `uid`                | (prefix) → string                                                | Prefix plus shortened uppercase UUID. No central uniqueness check.                                                                                                   |
| 4   | D `unavailable`        | () → boolean                                                     | Combine operations and order storage failure flags.                                                                                                                  |
| 5   | D `stock`              | (item, variant index, orders = readHistory()) → number           | Baseline less uncancelled reservations, floored at zero. Inventory and storefront.                                                                                   |
| 6   | D `available`          | (order items) → boolean                                          | Every line must match a visible variant, size, price and sufficient current stock. Caller checks nonempty basket.                                                    |
| 7   | D `recordOrder`        | (order, action) → void                                           | Append activity to operations. Include affected variants with at most five remaining. Does not save the order.                                                       |
| 8   | D `request`            | (service, treatment, slot, choice, profile) → request ID         | From /#consult. Insert requested visit, optional v1.0 consent and event. Caller restricts selections and time.                                                       |
| 9   | D `subscribe`          | (callback) → unsubscribe function                                | Internal listener for storage and alovia events. No polling of a server.                                                                                             |
| 10  | D `useDemo`            | () → State                                                       | React subscription to operations with initial snapshot for prerender.                                                                                                |
| 11  | D `useOrders`          | () → Order[]                                                     | React subscription to history with empty prerender snapshot.                                                                                                         |
| 12  | B `useBag`             | (optional selector) → state or selection                         | Zustand lines, dialog reference and local persistence flag. Drawer restores positive safe counts below 1 billion.                                                    |
| 13  | B `change`             | (variant ID, quantity) → void                                    | Reject unavailable positive quantities, delete nonpositive lines, persist bag and update store.                                                                      |
| 14  | B `add`                | (product, index, count = 1) → void                               | Accumulate quantity through change, then open the bag when mounted.                                                                                                  |
| 15  | M `cartItems`          | (lines, catalogue = products) → OrderItem[]                      | Pure expansion by slug and size index. Keep positive quantities. Checkout supplies current items.                                                                    |
| 16  | M `totals`             | ({items, coupon, express}) → subtotal, discount, shipping, total | Pure INR calculation using two recognized coupons.                                                                                                                   |
| 17  | M `paymentStatus`      | (order) → label                                                  | Customer display including due, deferred, plan approved and refund states.                                                                                           |
| 18  | M `estimate`           | (order) → formatted date                                         | Creation date plus two or five calendar days. No carrier data.                                                                                                       |
| 19  | M `makeOrder`          | (basket, method, option, outcome) → Order                        | Create snapshot, timestamp, two references and initial delivery. No persistence until saved.                                                                         |
| 20  | M `readHistory`        | () → OrderHistory                                                | Read cached orders. Validate array, item values, profile, method, outcome and reference fields. Fall back to memory on failure.                                      |
| 21  | M `saveOrder`          | (order) → boolean                                                | Stamp update, prepend and replace same ID, write orders and signal. False indicates memory mode. Transition checks belong to callers.                                |
| 22  | M `storageUnavailable` | () → boolean                                                     | Return order-store failure flag.                                                                                                                                     |
| 23  | M `invoice`            | (order) → string                                                 | Build watermarked line-item text from the order snapshot. No financial document is issued.                                                                           |
| 24  | C `loadDraft`          | () → draft                                                       | Read tab draft only if provider belongs to method and profile, outcome, coupon and express flag are supported. Else use defaults.                                    |
| 25  | C `submit`             | () → void                                                        | Component state supplies basket and selections. Check lock, lines and availability. Save attempt, record activity, advance to processing and clear successful lines. |
| 26  | C `retry`              | () → void                                                        | Check latest outcome, link previous ID, cancel a pending hold and return to payment. The next submission creates another record.                                     |
| 27  | A `Fulfil.update`      | (next order, label) → void                                       | Nested handler rejects stale records and newly unavailable reservations. Persists order and activity.                                                                |
| 28  | A `Booking.save`       | (next visit status) → void                                       | Nested handler checks freshness, future confirmation and coordinator conflicts, then updates visit and activity.                                                     |
| 29  | R `status`             | (order) → label                                                  | Pure reporting classification prioritizes refund, failure, cancellation, non-success and unpaid COD before success.                                                  |
| 30  | R `revenue`            | (orders) → number                                                | Sum totals only where reporting status is Successful.                                                                                                                |

### Inline writes and presentation helpers

- **Products and inventory** use A's ProductForm submit handler. It requires a name and ordered sizes, numeric prices and nonnegative availability. It checks the original item and history before replacing a product through D.edit. Archiving toggles hidden. New local slugs use D.uid.
- **Consent** uses D.request and W's withdrawal handler. An accepted browser event can produce one new Withdrawn event for the request. The original event remains.
- **Customers** use W's Workspace projection over R.people, orders, visits and consent dates. Profiles have no separate persisted collection or customer creation API.
- **Notifications and activity** share event rows. W marks a selected event or all events read through D.edit. The alerts preference determines the initial read flag. **Settings** use the nested setPrefs patch helper and a separately confirmed reset.
- **Reports** use R.examples for in-memory examples, R.csv for string matrices and R.download for a temporary Blob URL. CSV quotes each cell, doubles quotes, uses CRLF and a UTF-8 BOM, and prefixes an apostrophe when whitespace or control characters precede a formula marker such as =, +, - or @. Use fictional inputs only.

### Example using the existing modules

From a client component under app/admin, the following calculation reads the same price snapshot as checkout. The example deliberately performs no write.

```ts
import { available, getState } from "../../components/demo";
import { cartItems, totals } from "../../components/shop/checkout/model";

const lines = { "dewdrop-serum-0": 1 };
const items = cartItems(lines, getState().items);
const canSubmit = items.length > 0 && available(items);
const quote = totals({ items, coupon: "GLOW10", express: false });
```

## D. Future contracts

The [proposed API](FUTURE-API-SPECIFICATION.md) is a design exercise. None of its paths, permissions or responses exist in this build.
