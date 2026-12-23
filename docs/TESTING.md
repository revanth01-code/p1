# Testing and verification

## Latest local regression

The complete combined tree at **ab49cda** passed **35 tests in one Playwright run** (5.9 minutes, two workers). This supersedes the [administration phase report](admin-report.md), which recorded 33 tests plus an overlapping seven-test rerun. The earlier [payment report](payment-simulation.md) describes its own revision. Historical counts are not additive.

| Check            | Evidence from this documentation review                                                 |
| ---------------- | --------------------------------------------------------------------------------------- |
| TypeScript       | npm run typecheck passed                                                                |
| ESLint           | npm run lint passed                                                                     |
| Production build | npm run build and postbuild passed with [known warnings](DEPLOYMENT.md)                 |
| Static inventory | All 64 route paths matched emitted HTML after excluding error documents                 |
| Playwright       | 35 passed, Chromium, local export                                                       |
| npm audit        | Registry advisory endpoint request failed. No current vulnerability count is available. |

A prior isolated clean install of the same manifests completed with npm ci using the local cache and a separate audit attempt. This review used the installed dependency tree for build and regression. Direct manifest pins were compared with installed-path entries in package-lock.json.

## Reproduce

Use the [setup instructions](../README.md#run-locally), then run from the repository root.

```sh
npx playwright install chromium
npm run typecheck
npm run lint
npm run build
npm test -- --workers=2 --reporter=line
npm audit
```

The config defaults to one worker for plain `npm test`. For a narrower run use `npm test -- tests/admin.spec.js`. Rebuild after application edits. [The fixture](../scripts/export.mjs) answers same-origin GET and HEAD requests from out using the configured loopback origin. It rejects unrelated origins and methods. These tests do not need a running development server or access to Vercel. Some tests regenerate tracked dashboard screenshots, so review git status before committing unrelated work.

## What the suites cover

| Suite                                       | Principal checks                                                                                                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [site](../tests/site.spec.js)               | 44 healthcare paths, reloads, internal destinations, image decoding, responsive layouts, pointer and touch interaction, form validation, service preselection, keyboard navigation, reduced motion, fallback and selected axe rules                                             |
| [clinical](../tests/clinical.spec.js)       | Homepage and visual captures with browser error checks                                                                                                                                                                                                                          |
| [transitions](../tests/transitions.spec.js) | Family artwork pairing, repeated selection, rapid navigation and history                                                                                                                                                                                                        |
| [shop](../tests/shop.spec.js)               | Product variants, gallery, keyboard and touch input, WebGL failure, cart persistence, quantity, navigation and accessibility                                                                                                                                                    |
| [payment](../tests/payment.spec.js)         | Delivery and coupons, duplicate clicks, processing reload, all seven payment categories, pending, failed and cancelled retries, confirmation, tracking and invoice                                                                                                              |
| [admin](../tests/admin.spec.js)             | Role previews, logout, nested routes, filters, sorting, pagination, theme, report download, paid order, refund and availability, retry totals, cross-tab tracking, catalogue updates, local preview, consultation, appointment, consent withdrawal, reset and malformed storage |

The width matrix covers 320, 375, 390, 430, 768, 1024, 1440 and 1920 pixels plus 844 × 390 landscape. It checks document overflow on home, shop, serum, checkout, history and all twelve dashboard modules. Other tests exercise selected dialogs, mobile navigation and keyboard paths. Passing an overflow assertion cannot establish the usability of every state.

## Evidence boundaries

The image gallery was inspected separately, including locally captured administration lists. Earlier overview axe probes reported no selected violations at 1440 and 390 pixels. They cover neither every theme nor every accessibility criterion. Follow the [manual walkthrough](DEMO-GUIDE.md) to check visible state changes. Physical-device behavior, cross-browser parity and deployed response times require separate review. The documentation session could not establish an HTTPS connection to the supplied host.
