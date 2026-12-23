# Alovia administration implementation report

23 December 2026 · Local static export · feature/admin-dashboard

## Delivered

[Demo access](http://127.0.0.1:3092/admin) offers three fictional roles. The responsive workspace includes a collapsible sidebar, phone drawer, workspace search, light and dark appearances, activity and read state, user preferences, a confirmation step for reset and keyboard-operable native dialogs. The overview and six report types use shared records. Reports support filtering, column sorting, printable output and quoted CSV with formula-prefix protection.

Orders and payments share customer tracking, transaction references, attempts, status transitions and sample invoices. Pending approval checks catalogue availability. Eligible payments can be refunded. Checkout reserves inventory, and cancellation releases it. Existing interactive models and public assets are unchanged. A query-based preview serves browser-created products without rebuilding routes.

All six care categories use the public sample request form. A visit contains its preferred slot, current scheduling state and coordinator. Daily, weekly and monthly views use that same visit. Consent decisions and withdrawals are separate events. Customer profiles combine activity by fixed fictional profile. See [storage and inventory rules](../README.md#browser-data-and-inventory).

## Audit and resolution

- The working branch began at aab1b4c. Cached origin/demo/alovia-immersive advanced from a26f7a4 to 0e486c1 through the 3D commerce merge. Comparing 0e486c1 and d828924 produced no tree differences. Payment already descends from d828924. No integration merge was needed. The original untracked AGENTS.md remains untouched.
- The existing consultation UI only simulated a completion timer. It now writes a request before showing completion. Previously checkout views read local snapshots on mount. Shared subscriptions now invalidate on same-document writes and other tabs’ storage events.
- The first full test run rejected the new footer destination because the clinical route test expected exactly the clinical paths and shop. The test now includes /admin and retains exact link-set equality.
- The first rendering review identified a heavy slider and missing phone identity. The next review refined chart labels, metric typography, mobile filters and ring sizing. [Desktop](admin-1440.png) and [phone](admin-390.png) show the final export.
- Git fetch failed during DNS resolution. npm audit could not reach the advisory endpoint, so current remote changes and audit status remain unverified. The shell could not connect to loopback directly. Playwright MCP confirmed the preview and queried the local URLs. No publishing, merging, pushing or deployment took place.

## Verification

| Check | Observed result |
| --- | --- |
| Clean install | npm ci with prefer-offline and separate audit installed 372 packages in an isolated copy of the manifests |
| Static export | npm run build including postbuild passed. Lockfile, Vercel and Next configuration unchanged |
| TypeScript and ESLint | Passed |
| Full Playwright regression | 33 passed in 2.5 minutes including five admin tests |
| Expanded admin run | Seven passed in 35 seconds including two additional tests, for 35 distinct passing tests across runs |
| HTTP checks | 200 on /, /shop, /shop/checkout, /shop/orders, /admin and all 12 nested modules |
| Width checks | 320, 375, 390, 430, 768, 1024, 1440, 1920 and 844 × 390 landscape across overview, all modules, clinical home, shop, serum, checkout and orders |
| Accessibility | No selected axe WCAG A/AA violations on the light overview at 1440 and 390. Automated checks cannot establish accessibility compliance |

Coverage includes provider simulations, failed retries, cross-tab tracking, refresh persistence, confirmation, refunds, stock restoration, price changes, new product preview, care scheduling, consent history, corrupt storage recovery, role previews, logout, reports, navigation, all 44 clinical routes, WebGL fallback, touch, reduced motion, asset checks and transition regressions. The width matrix asserts document overflow. It does not simulate physical devices or every dialog at every resolution.

### Performance observations

Three fresh Chromium contexts per viewport loaded the exported overview through Playwright’s filesystem request handler. The first visible metric was sampled at 315, 300 and 252 ms on desktop and 232, 222 and 219 ms on phone. Median DOMContentLoaded times were 36 and 44 ms respectively. Script bodies measured about 561 KiB uncompressed. This includes framework code. No hosted network, throttling or real-user measurements were involved. Reproduce with `node scripts/admin-profile.mjs`.

### Boundaries

- Local storage is mutable and unencrypted. Simultaneous writes can race. UI roles, appointments, financial actions, activity and consent have demonstration value only. No real credentials, transactions, clinical records or cross-device sync are supported.
- Inventory uses two bottle sizes and shared sample art for additions. Business hours are display preferences. Reports use current stock and historical order snapshots. The seed set is generated relative to the local date. It cannot be edited. Pending approval in another tab does not empty the customer’s existing cart.
- The existing build warns about multiple parent lockfiles and the experimental viewTransition key. The approved configuration was preserved. The React documentation lookup returned current guidance because exact 19.2.4 documentation was unavailable.
- The original payment implementation remains at aab1b4c. Local commits 7cf36fa and 3304348 add the shared records and dashboard respectively. The documentation commit contains this report and final images. Run `git log --oneline -4` for the resulting history.
