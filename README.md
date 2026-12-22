# Alovia Healthcare · Independent frontend demonstration

A responsive redesign study based on the service hierarchy of [Alovia Healthcare](https://www.aloviahc.com/). This independent project is unaffiliated with the official site. Its 44 static routes cover six service families, 30 treatment topics, the weight management rationale, general information and sample interfaces.

**Demo status** — Manual deployment is pending. No hosted URL has been verified.

![Desktop view of the independent demo](docs/desktop.webp)

[Mobile layout](docs/phone.webp) · [Treatment discovery](docs/directory.webp) · [Interactive model](docs/detail0.webp)

## Explore the site

- Start at the homepage and follow Explore treatments to browse Slimming, Skin, Hair, Laser, Ayurveda and Physiotherapy. Use the eye buttons to preview a category or its title to open the full page.
- Choose Explore in 3D for simplified skin, scalp, handpiece and knee illustrations. Drag horizontally or use rotation buttons. Use the magnifiers to zoom, the centre control to reset and the plus marker to identify a landmark. The knee bends as the scene crosses the viewport.
- Follow a treatment's consultation link to preselect a service. Only sample choices are accepted. Consultation, review and payment interfaces have no backend, persistent records, live bookings or financial processing.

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

## Manual preview deployment

1. Use a new, isolated project. Keep the original website and its domains separate. Confirm the project has access protection before sharing any preview. A first Git import can publish the default branch to a production URL.
2. For [Vercel static hosting](https://vercel.com/docs/project-configuration/vercel-json), use the repository root, Other framework preset, Node 24.x, `npm ci`, build command `npm run build` and output directory `out`. The included configuration enables extensionless HTML paths and sends noindex headers. The postbuild script makes Next route segment filenames portable.
3. For a manual CLI preview, authenticate with `vercel login`, link only the intended demo project with `vercel link`, confirm [deployment protection](https://vercel.com/docs/deployment-protection), then run `vercel deploy` without production flags. Future Git previews should use a branch distinct from the configured production branch.
4. Check deep links and reloads for all paths in the route registry. Test navigation, images, scroll reversal, model controls, reduced motion, sample validation and browser errors on the hosted origin. Verify no live form submissions. Record the verified preview address here only after release.

For another static host, serve the **contents** of `out/` over HTTPS with clean HTML paths. Preserve `_next/` and the generated route data files. A catch-all homepage rewrite will break deep links.

## Scope and approvals

Some historical descriptions, policies and contact details are incomplete. The brand mark is a provisional interpretation. The imagery and models do not document Alovia staff, premises, equipment or expected treatment results. This project provides no medical advice. Keep previews restricted until brand rights, content, imagery and clinical language have been reviewed. Noindex is a search preference. It does not restrict access.
