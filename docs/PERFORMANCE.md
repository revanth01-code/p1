# Performance evidence

These measurements come from local production exports. The three studies below use different revisions and harnesses. Their values should only be compared within a study.

## 1. Healthcare and commerce optimization

The local performance review compared **d832635 → d828924**, before the full payment and administration features. Values below were checked against the baselineMedians and reviewMedians records in the local samples.json capture. The raw lab files are ignored by Git.

| Median                                |  Baseline |  Reviewed | Interpretation                |
| ------------------------------------- | --------: | --------: | ----------------------------- |
| Desktop home requests                 |        57 |        22 | 35 fewer, a 61.4% reduction   |
| Desktop home JS transfer              | 258,925 B | 211,058 B | 18.5% smaller                 |
| Desktop checkout requests             |        55 |        15 | 40 fewer                      |
| Checkout JS transfer on both profiles | 262,859 B | 161,867 B | 38.4% smaller                 |
| Desktop checkout CLS                  |   0.09603 |   0.00085 | Smaller shift                 |
| Mobile checkout CLS                   |   0.15848 |         0 | Zero observed median          |
| Mobile shop LCP                       |  1,164 ms |    968 ms | Faster in this sample         |
| Mobile home LCP                       |  1,740 ms |  2,424 ms | Slower despite fewer requests |
| Mobile serum LCP                      |    788 ms |  1,092 ms | Slower in this sample         |

Three cold Chromium observations per profile and version used loopback HTTP, gzip for text and disabled browser caching. Desktop used 1440 × 900 at DPR 1. The simulated phone used 390 × 844 at DPR 2, touch, 4× CPU slowdown, 80 ms latency, 4 Mbps down and 1.44 Mbps up. The checkout began with a saved item. These are small, variable samples.

### What changed

- Selective link prefetching reduced speculative route payloads. The catch-all page uses a dynamic service experience boundary. Product scroll code loads only for the relevant scenes. Secondary navigation may need a fresh request.
- Cart hydration and reserved summary space reduced initial layout movement. A large cart can still shift content.
- A local 960 × 640 hero option weighs 74,948 bytes versus 173,128 bytes for the larger original. The shop supplies 18 local gallery images. Next's runtime image optimization is disabled for export.
- On-demand drawing, viewport checks, capped pixel ratios and a smaller procedural light map reduce rendering work. The graphics.json instrumented bottle probe recorded **0 idle and 0 offscreen draw calls** on both profiles. During rotation it counted 150 desktop and 155 simulated phone draw calls over the probe intervals. These counts are not frame rates or proof of zero GPU cost.
- A ready image can precede an interactive viewer. The simulated phone's reviewed storefront viewer median was 3.64 seconds in that study.

## 2. Payment implementation

The [payment phase report](payment-simulation.md) recorded a separate single cold sample per profile. Adding the checkout UI increased decoded JavaScript from 519,409 to 555,122 bytes and requests from 15 to 19. This was a file-backed harness. Decoded bytes and compressed transfer bytes describe different quantities.

## 3. Dashboard

The [administration review](admin-report.md) used three fresh Chromium contexts per size and Playwright's file-backed response handler. Readiness is performance.now sampled after waiting for a visible metric, including automation overhead.

| Width | Visible metric samples | Median | Median DOMContentLoaded | Script bodies |
| ----- | ---------------------- | -----: | ----------------------: | ------------: |
| 1440  | 315, 300, 252 ms       | 300 ms |                   36 ms |      ~561 KiB |
| 390   | 232, 222, 219 ms       | 222 ms |                   44 ms |      ~561 KiB |

After building, run `node scripts/admin-profile.mjs` for this harness. Review [measure-export.mjs](../scripts/measure-export.mjs) for the older route profiler. Hosted latency, field INP, Lighthouse scores, sustained FPS and real-device battery cost remain unmeasured. Do not infer them from local navigation timings.
