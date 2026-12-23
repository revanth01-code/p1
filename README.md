# Alovia · Healthcare and interactive commerce

![Next.js 16.5.3](https://img.shields.io/badge/Next.js-16.5.3-222222)
![React 19.2.4](https://img.shields.io/badge/React-19.2.4-136987)
![TypeScript 5.9.3](https://img.shields.io/badge/TypeScript-5.9.3-3178C6)

[Live demo](https://p1-gamma-nine.vercel.app/) · [Original reference](https://www.aloviahc.com/) · [Guided walkthrough](docs/DEMO-GUIDE.md) · [All 64 routes](docs/ROUTES.md)

Alovia is an independent **frontend prototype** for exploring healthcare services, inspecting sample products in 3D and following a simulated purchase or consultation into a company dashboard. A visitor can place an order in one tab and watch its delivery status change when a demo administrator updates it in another.

The redesign restores a healthcare-first directory after an early retail concept obscured treatment discovery. A separate fictional shop demonstrates commerce, checkout and fulfilment. The staff workspace brings these flows together using records in the same browser.

**Use fictional data only.** The application has no backend REST endpoints, database, secure login, real appointments or payment processing. The consent selector is a UI demonstration with no medical or legal effect. This independent project is unaffiliated with the reference site.

![Alovia healthcare homepage](docs/desktop.webp)

## Contents

[Explore](#explore) · [Run locally](#run-locally) · [Technology](#technology) · [Verification](#verification) · [Documentation](#documentation) · [Limitations](#limitations)

## Explore

Links below use the supplied deployment. All paths were verified against the local static export. External checks timed out during the documentation review.

| Area               | Open a page                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Healthcare         | [Home](https://p1-gamma-nine.vercel.app/) · [About](https://p1-gamma-nine.vercel.app/about) · [Consultation and consent](https://p1-gamma-nine.vercel.app/#consult)                                                                                                                                                                                                                     |
| Services           | [Slimming](https://p1-gamma-nine.vercel.app/services/slimming) · [Skin](https://p1-gamma-nine.vercel.app/services/skin) · [Hair](https://p1-gamma-nine.vercel.app/services/hair) · [Laser](https://p1-gamma-nine.vercel.app/services/laser) · [Ayurveda](https://p1-gamma-nine.vercel.app/services/ayurveda) · [Physiotherapy](https://p1-gamma-nine.vercel.app/services/physiotherapy) |
| Commerce           | [Storefront](https://p1-gamma-nine.vercel.app/shop) · [Dewdrop Serum](https://p1-gamma-nine.vercel.app/shop/dewdrop-serum) · [Silk Oil](https://p1-gamma-nine.vercel.app/shop/silk-oil) · [Dusk Milk](https://p1-gamma-nine.vercel.app/shop/dusk-milk)                                                                                                                                  |
| Purchasing         | [Checkout](https://p1-gamma-nine.vercel.app/shop/checkout) · [History](https://p1-gamma-nine.vercel.app/shop/orders) · [Tracking](https://p1-gamma-nine.vercel.app/shop/orders?view=tracking)                                                                                                                                                                                           |
| Staff              | [Demo access](https://p1-gamma-nine.vercel.app/admin) · [Overview](https://p1-gamma-nine.vercel.app/admin/overview) · [Orders](https://p1-gamma-nine.vercel.app/admin/orders) · [Payments](https://p1-gamma-nine.vercel.app/admin/payments)                                                                                                                                             |
| Care operations    | [Consultations](https://p1-gamma-nine.vercel.app/admin/consultations) · [Calendar](https://p1-gamma-nine.vercel.app/admin/calendar) · [Consent](https://p1-gamma-nine.vercel.app/admin/consent) · [Customers](https://p1-gamma-nine.vercel.app/admin/customers)                                                                                                                         |
| Company operations | [Products](https://p1-gamma-nine.vercel.app/admin/products) · [Inventory](https://p1-gamma-nine.vercel.app/admin/inventory) · [Reports](https://p1-gamma-nine.vercel.app/admin/reports) · [Activity](https://p1-gamma-nine.vercel.app/admin/activity) · [Settings](https://p1-gamma-nine.vercel.app/admin/settings)                                                                     |

For a quick demonstration, add a product, complete checkout with **Success**, then open demo access in a second tab. Choose **Administrator** and select **Browser only** in Orders. Advance the order and return to customer tracking. The default combined view also includes read-only SEED examples.

| Interactive packaging                                 | Company overview                                     |
| ----------------------------------------------------- | ---------------------------------------------------- |
| ![Serum viewer and options](docs/images/product.webp) | ![Dashboard with seeded orders](docs/admin-1440.png) |

## Run locally

Use a modern Node.js installation with npm. Next declares Node ≥20.9.0. The repository has no project-wide engines or packageManager pin. Previous setup guidance used Node 24 LTS. This review used Node 26.15.1, npm 11.10.1 and Git 2.53.0 for Windows. Use npm with lockfile v3 support.

If GitHub requires access, sign in with an account that has repository permission using your Git credential manager or authorized SSH setup. Never embed credentials in clone URLs. Check out a revision containing the administration module. The default branch may differ from the reviewed snapshot.

```sh
git clone https://github.com/revanth01-code/p1.git alovia-shop
cd alovia-shop
git switch feature/admin-dashboard
npm ci
npm run dev -- -p 3088
```

The branch command assumes the remote feature branch still exists. For the exact reviewed application tree, use `git switch --detach ab49cda` after fetching that commit. The documentation branch is local until published.

Open [home](http://127.0.0.1:3088/), [shop](http://127.0.0.1:3088/shop) or [demo access](http://127.0.0.1:3088/admin). No application environment variables are required. In Windows PowerShell, use npm.cmd and npx.cmd if execution policy blocks the script shims.

### Production export and preview

Stop the development server before rebuilding. These commands create and serve the static export locally.

```sh
npm run build
node scripts/preview-export.mjs 3092
```

Open [the local export](http://127.0.0.1:3092/) or [its dashboard](http://127.0.0.1:3092/admin). Restart the preview after each rebuild. The start script runs development mode. Use the preview script to inspect the production files.

## Technology

Versions below match the direct pins in both manifests. Groups reflect how the project uses each package. Most tooling is listed under dependencies, with axe-core under devDependencies.

| Application layer   | Packages and browser features                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Pages and rendering | Next.js 16.5.3 App Router, React and React DOM 19.2.4, TypeScript 5.9.3, webpack static export                   |
| Graphics            | Three.js 0.180.0 and React Three Fiber 9.6.1 for clinical and product scenes                                     |
| Interactions        | GSAP 3.15.0 including ScrollTrigger, Motion 12.42.2, native view transitions, CSS and Web Animations             |
| Interface and state | Lucide React 1.24.0, Geist font, custom CSS, SVG and CSS charts, Zustand 5.0.13, localStorage and sessionStorage |

| Development and delivery                                 | Role                                                                        |
| -------------------------------------------------------- | --------------------------------------------------------------------------- |
| Playwright Test 1.62.1 and axe-core 4.11.4               | Browser regressions and selected accessibility checks                       |
| ESLint 9.39.4, eslint-config-next 16.5.3, Prettier 3.9.5 | Static checks and formatting                                                |
| sharp 0.35.6                                             | Image processing and optimized documentation captures                       |
| Type definitions                                         | @types/node 22.20.1, @types/react 19.2.18, @types/react-dom 19.2.5          |
| Git, GitHub, npm and Vercel                              | Source history, repository hosting, locked installation and static delivery |

Codex assisted implementation and documentation. Context7 supplied reference material, including React subscription guidance. Playwright MCP supported browser inspection. The automated suite uses the project’s Playwright runner. A 21st.dev search explored interface references. Design engineering, React performance and interface review skills informed the dashboard review. The historical audit records Higgsfield as available for consideration with credit constraints. No successful Higgsfield generation is asserted. These development aids are outside the application runtime.

## Verification

After a production build, install the test browser once and run the checks.

```sh
npx playwright install chromium
npm run typecheck
npm run lint
npm test
npm audit
```

**35 tests passed in one local regression run** against the combined application at ab49cda. TypeScript, lint and the production export passed. The advisory request failed, so the vulnerability count is unknown. Local profiling recorded a desktop home request reduction from 57 to 22 in the commerce optimization phase. A separate dashboard review measured a 300 ms desktop median to its first visible metric. See the measurement conditions before comparing results.

## Documentation

| Guide                                                           | Contents                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| [Features](docs/FEATURES.md)                                    | Clinical models, store, payment options, administration and reports |
| [Routes](docs/ROUTES.md)                                        | All generated paths, data sources and query states                  |
| [Demo guide and screenshots](docs/DEMO-GUIDE.md)                | Same-browser order and consultation walkthroughs                    |
| [Architecture](docs/ARCHITECTURE.md)                            | Diagrams, repository map, synchronization and roadmap               |
| [Data models](docs/DATA-MODELS.md)                              | Schema, identity, stock, consent, order lifecycle and recovery      |
| [Implemented interfaces](docs/API.md)                           | Server and original-site evidence, browser functions and examples   |
| [Proposed REST specification](docs/FUTURE-API-SPECIFICATION.md) | Future contracts only. No implemented endpoints.                    |
| [Performance](docs/PERFORMANCE.md)                              | Local comparisons, tradeoffs and missing field data                 |
| [Testing](docs/TESTING.md)                                      | Reproduction steps and scope of the evidence                        |
| [Challenges](docs/CHALLENGES.md)                                | Historical constraints, fixes and unresolved causes                 |
| [Deployment](docs/DEPLOYMENT.md)                                | Branch history, Vercel settings and release verification            |
| [Payment phase report](docs/payment-simulation.md)              | Historical checkout design and benchmark                            |
| [Administration phase report](docs/admin-report.md)             | Historical integration and verification results                     |

## Limitations

Browser records are editable and can disappear when site data is cleared. Other origins, devices and browser profiles do not share them. Concurrent changes can conflict. The role chooser is a preview. Never enter private, clinical or financial information. Original content recovery was incomplete, and illustrative policies, products, people and services require independent review. The [future architecture](docs/ARCHITECTURE.md#proposed-future-architecture) describes the engineering work needed before considering real operations.
