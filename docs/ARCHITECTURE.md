# Architecture and maintenance map

## Static application

The finite route set allows Next.js to render the public pages and dashboard entry points at build time. Static hosting can serve deep links without running a Next server. React hydrates controls in the browser. Browser-created products share a query-based preview page because an existing export cannot emit new files.

```mermaid
flowchart LR
  Registry[Routes and catalogue] --> Build[Next.js webpack build]
  Pages[App Router pages] --> Build
  Build --> Export[Static HTML and route payloads]
  Export --> Files[Local preview or Vercel]
  Media[Local WebP assets] --> Files
  Files --> UI[React in browser]
  UI --> Scenes[On-demand WebGL or stills]
  UI --> Local[Browser storage]
```

## Public and administration boundaries

The root layout supplies the font and shared public shell. Header checks the pathname and administration CSS hides the public framing. Administration uses its own menu, charts, dialogs and scoped theme. Feature navigation uses real exported paths. Table selections and filters are UI state. There is no separate API or dashboard copy of customer orders.

```mermaid
flowchart TB
  Clinical[Clinical consultation] --> Operations[demo.ts]
  Shop[Store and bag] --> Operations
  Shop --> Checkout[Checkout]
  Checkout --> Orders[checkout/model.ts]
  Checkout --> Operations
  Orders --> History[Customer history]
  Admin[Dashboard and actions] <--> Orders
  Admin <--> Operations
  Examples[Read-only generated examples] --> Admin
```

## Checkout and payment

```mermaid
flowchart LR
  Bag --> Delivery --> Shipping --> Payment
  Payment --> Validate{Valid basket and stock?}
  Validate -->|No| Bag
  Validate -->|Yes| Save[Persist order and attempt]
  Save --> Processing --> Result
  Save -->|Success| Clear[Remove ordered lines]
  Result -->|Unsuccessful| Retry[Keep basket and link retry]
  Retry --> Payment
  Result --> Tracking
  Save --> Dashboard
```

A local submit lock prevents repeated clicks during one submission. The order is written before the processing delay. Reloading with a recognized processing ID opens its result. A new retry has its own transaction and order ID. See [calculation and attempt rules](DATA-MODELS.md).

## Consultation and consent

```mermaid
flowchart TD
  Form[Sample selections] --> Valid{Valid choices and time?}
  Valid -->|No| Form
  Valid -->|Yes| Request[Requested visit]
  Request --> Choice{Consent selection}
  Choice -->|Skip| None[No consent event]
  Choice -->|Accept| Accepted
  Choice -->|Reject| Rejected
  Accepted --> Withdrawal[Append withdrawal event]
  Request --> Slot[Coordinator and slot check]
  Slot --> Confirmed
  Confirmed -->|Reschedule| Slot
  Confirmed --> Completed
  Confirmed --> Cancelled
  Request --> Cancelled
```

Consent is an optional parallel demonstration. No clinical decision depends on it. The calendar is a projection of visits.

## Synchronization

```mermaid
sequenceDiagram
  participant A as Writing tab
  participant R as Local model
  participant S as localStorage
  participant B as Other same-origin tab
  A->>R: Submit or update
  R->>S: Write JSON
  R-->>A: Custom alovia event
  S-->>B: Native storage event
  B->>S: Read current snapshot
  A->>R: Read current snapshot
```

The two model subscriptions use React useSyncExternalStore. The bag separately updates Zustand immediately and reloads saved lines on storage events. Tab-local drafts and roles follow a different lifetime. If persistence fails, the writer may see temporary changes that another tab cannot see.

## Repository map

```text
app/
  layout.tsx, page.tsx, not-found.tsx, icon.svg
  globals.css, experience.css
  [...path]/page.tsx                  healthcare registry expansion
  shop/
    layout.tsx, page.tsx, shop.css, checkout.css
    [slug]/, preview/, checkout/, orders/
  admin/
    page.tsx, [module]/page.tsx, routes.ts
    Dashboard.tsx, Actions.tsx, Charts.tsx, data.ts, admin.css
components/
  routes.json, catalog.ts             service hierarchy and editorial text
  Header.tsx, Common.tsx, Discovery.tsx, Demos.tsx
  ClinicalModel.jsx, Stage.tsx, ServiceExperience.tsx
  rendering.ts, artwork.ts            graphics gates and transition identity
  demo.ts                             operations and subscriptions
  shop/
    products.ts, Store.tsx, Bag.tsx, Viewer.tsx, Bottle.jsx, story.ts
    checkout/                         model.ts, Checkout.tsx, Shared.tsx, Orders.tsx
public/                               care, exam and illustration assets
  shop/                               rendered variant gallery
scripts/
  export.mjs, preview-export.mjs      test fixture and HTTP preview
  measure-export.mjs, admin-profile.mjs
  render-shop.mjs, studies.mjs         graphics tooling
tests/                                six Playwright specifications
docs/                                 guides, evidence and screenshots
package.json, package-lock.json        scripts and pinned packages
tsconfig.json, react.d.ts, eslint.config.mjs
playwright.config.ts, next.config.mjs, static-routes.mjs, vercel.json
```

## Proposed future architecture

**Proposal only.** Retain the screens and replace local operations with authenticated adapters. Separate the session, resource permissions and data ownership from UI role selection.

```mermaid
flowchart LR
  Clients[Public and staff clients] --> API[Authenticated REST API]
  API --> Policy[Resource and role checks]
  Policy --> Commerce[Orders and inventory]
  Policy --> Care[Visits and consent]
  Commerce --> DB[(Persistent storage)]
  Care --> DB
  Commerce --> Provider[Authorized payment provider]
  Provider --> Worker[Verified webhook processor]
  Worker --> Commerce
  DB --> Reports[Scoped reporting jobs]
  API --> Audit[Monitoring and audit events]
```

1. Define identity, data minimization, access policies and retention before accepting personal data.
2. Add versioned APIs, database migrations, transactional stock, unique attempts and conflict-aware scheduling.
3. Integrate an authorized gateway in a separate environment, verify callbacks and reconcile retries.
4. Review consent semantics and event retention with the appropriate domain owners. Add access logging and recovery exercises.
5. Establish scoped reporting, monitoring, alerting, release gates and separate preview and production infrastructure.

See the [proposed contracts](FUTURE-API-SPECIFICATION.md).
