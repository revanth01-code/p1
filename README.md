# Alovia Healthcare · Independent frontend demonstration

A responsive redesign study based on the service hierarchy of [Alovia Healthcare](https://www.aloviahc.com/). This independent project is unaffiliated with the official site. Its 44 static routes cover six service families, 30 treatment topics, the weight management rationale, general information and sample interfaces.

**Demo status** — Manual deployment is pending. No hosted URL has been verified.

![Desktop view of the independent demo](docs/desktop.webp)

[Mobile layout](docs/phone.webp) · [Treatment discovery](docs/directory.webp) · [Interactive model](docs/detail0.webp)

## Explore the site

- Start at the homepage and follow Explore treatments to browse Slimming, Skin, Hair, Laser, Ayurveda and Physiotherapy. Use the eye buttons to preview a category or its title to open the full page.
- Choose Explore in 3D for simplified skin, scalp, handpiece and knee illustrations. Drag horizontally or use rotation buttons. Use the magnifiers to zoom, the centre control to reset and the plus marker to identify a landmark. The knee bends as the scene crosses the viewport.
- Follow a treatment's consultation link to preselect a service. Only sample choices are accepted. The consultation and checkout simulations persist fictional records in this browser. Reviews remain previews. There are no live bookings or financial transactions.

## Architecture

Next.js 16 App Router, React 19 and TypeScript produce a static export using webpack. The page registry lives in `components/routes.json`. Page composition and styling live under `app/`. Icons come from Lucide. All photos are local AI illustrations of fictional settings and people.

GSAP ScrollTrigger maps native scroll to the hero, masks, layered introduction, active service, camera and lighting. Desktop previews use CSS sticky positioning. Smaller screens expose descriptions beside the service links. Motion handles button feedback. React View Transitions provide progressive enhancement for supported browsers.

Three.js and React Three Fiber load near the viewer. On-demand rendering, capped pixel density and viewport observation limit work. Static model renders support reduced motion, data saving, low reported device memory and unavailable WebGL. The educational geometry is simplified and the handpiece is generic.

## Local setup

Use Node.js 24 LTS and npm for a fresh checkout. No environment variables or services are required. The lockfile pins dependencies.

```sh
npm ci
npm run dev -- -p 3077
```

Open [localhost](http://127.0.0.1:3077/). Development uses loopback. No production server is required.

## Build and test

```sh
npx playwright install chromium
npm run build
npm run typecheck
npm run lint
npm test
```

Install the browser once. Rebuild before testing changed source. Playwright serves the contents of `out/` through its local request handler and rejects external origins and methods other than GET and HEAD. Tests exercise direct loads and reloads, asset decoding, responsive widths, navigation, keyboard and touch interactions, sample forms, scene reversal, zoom, labels, WebGL fallback and selected axe-core rules. Screenshots and JSON evidence are written to `screenshots/clinical/` and excluded from Git.

## Company dashboard

After building, run `node scripts/preview-export.mjs 3092` and use [demo access](http://127.0.0.1:3092/admin). The healthcare footer also links to the workspace. Choose Administrator for all modules, Order Manager for sales and catalogue work or Consultation Coordinator for care. The avatar opens logout. Roles are tab-local UI previews with no password or access protection. Use only fictional catalogue and company details.

1. Open [the shop](http://127.0.0.1:3092/shop) in another tab. Add a bottle, proceed through checkout and simulate a payment. In Orders choose **Browser only**, open the reference and advance delivery. Check the same order under **Order history** in the shop. Retry a failed checkout and inspect the linked attempts in Payments.
2. Use [the consultation preview](http://127.0.0.1:3092/#consult). Select sample details, a treatment, a preferred slot and an optional consent decision. In Consultations confirm the request with a fictional coordinator. Open Calendar to reschedule or cancel. The appointment is the scheduled state of that request. A coordinator can have only one browser appointment in a 30-minute interval. Business hours are illustrative. Completion can be simulated early. Consent events have no legal or medical validity. Withdrawal appends another event.
3. Products and Inventory edit the same catalogue. New products share sample artwork and use the exported /shop/preview route with a local ID. Each product has two ordered bottle sizes. Editing size reuses the variant slot for existing carts. Paid order snapshots keep their original quantities and prices.
4. Use Overview and Reports to switch date ranges and data source. Select a chart legend or move the date slider. Export the filtered report or print it. In Settings, reset only if you want to erase this origin’s demonstration records. Reset requires confirmation.

### Browser data and inventory

- The Zustand bag uses **alovia-sample-bag-v1**. The checkout model retains **alovia-demo-orders-v1** with optional reservation, update, refund and previous-attempt fields. Older snapshots remain readable and do not consume stock retroactively. Retrying creates a linked record with its own transaction reference. Total orders counts every attempt record. Successful payment and revenue measures count only successful, uncancelled, unrefunded simulations excluding unpaid COD. EMI and Pay Later successes count the whole approved amount. Average paid order uses that same population. Product gross excludes shipping and discounts.
- **alovia-operations-v1** holds versioned catalogue, requests, consent events, activity, read flags and workspace settings. Customer IDs derive from fixed fictional profiles. Matching names link consultation and checkout activity. SEED examples roll with the local date in memory. They contribute to combined views only, never overwrite browser data or consume stock, and cannot be edited. Use Browser only for evaluation. Date filters use record creation time. Inventory is always current.
- **components/demo.ts** and **components/shop/checkout/model.ts** expose typed browser operations. React subscribes through useSyncExternalStore, local change events and cross-tab storage events. Invalid data can leave a store in temporary memory mode to protect the unreadable original. Confirmed reset clears these stores, the cart and the current tab’s draft.
- A cart reserves nothing. Successful checkout including COD or approval of a pending payment reserves units immediately. Available stock is the configured baseline less reserved quantities. Delivery keeps the deduction. Cancellation and pre-delivery refund release stock. A refund after delivery does not imply a return. Five or fewer units trigger a low-stock indication. Checkout checks prices, sizes, visibility and quantity again.
- One origin and browser profile share data. Different ports, devices and browsers are independent. Storage is editable, capacity-limited and lacks atomic cross-tab writes. Simultaneous edits can race. Activity is a demo history. Never enter personal, clinical or payment secrets. A production replacement would need authenticated server APIs, server-side role enforcement, idempotent transactions, atomic stock and appointment constraints, validation and a separately reviewed privacy and retention design.

### Dashboard validation

Run `npm test -- tests/admin.spec.js` against a fresh export. Run `node scripts/admin-profile.mjs` for local Chromium timings and selected axe checks. Fresh-context median time to the first overview metric was 300 ms at 1440 px and 222 ms at 390 px in three runs per size. The intercepted export served about 561 KiB of JavaScript without network compression. These local observations do not predict hosted Core Web Vitals. See the [implementation report](docs/admin-report.md), [desktop screenshot](docs/admin-1440.png) and [phone screenshot](docs/admin-390.png).

## Manual preview deployment

1. Use a new, isolated project. Keep the original website and its domains separate. Confirm the project has access protection before sharing any preview. A first Git import can publish the default branch to a production URL.
2. For [Vercel static hosting](https://vercel.com/docs/project-configuration/vercel-json), use the repository root, Other framework preset, Node 24.x, `npm ci`, build command `npm run build` and output directory `out`. The included configuration enables extensionless HTML paths and sends noindex headers. The postbuild script makes Next route segment filenames portable.
3. For a manual CLI preview, authenticate with `vercel login`, link only the intended demo project with `vercel link`, confirm [deployment protection](https://vercel.com/docs/deployment-protection), then run `vercel deploy` without production flags. Future Git previews should use a branch distinct from the configured production branch.
4. Check deep links and reloads for all paths in the route registry. Test navigation, images, scroll reversal, model controls, reduced motion, sample validation and browser errors on the hosted origin. Verify no live form submissions. Record the verified preview address here only after release.

For another static host, serve the **contents** of `out/` over HTTPS with clean HTML paths. Preserve `_next/` and the generated route data files. A catch-all homepage rewrite will break deep links.

## Scope and approvals

Some historical descriptions, policies and contact details are incomplete. The brand mark is a provisional interpretation. The imagery and models do not document Alovia staff, premises, equipment or expected treatment results. This project provides no medical advice. Keep previews restricted until brand rights, content, imagery and clinical language have been reviewed. Noindex is a search preference. It does not restrict access.
