# Git history and static delivery

## Verified source

Repository [revanth01-code/p1](https://github.com/revanth01-code/p1) · [Supplied deployment](https://p1-gamma-nine.vercel.app/)

The documentation branch starts at **ab49cda** on feature/admin-dashboard. This is the newest complete implementation in the available checkout. Its tree matches de0900e and its parents are de0900e and 0e486c1. The latter has the same tree as d828924. A fresh fetch failed during DNS resolution. Cached origin/HEAD points at demo/alovia-immersive. A Git default branch does not identify the Vercel production branch.

| Branch or milestone                 | Evidence                           | Outcome                                                                                     |
| ----------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| healthcare-baseline                 | 1881e19                            | Preserved original frontend baseline                                                        |
| demo/alovia-immersive               | 305ed29, 1bf4cd1, 1fe8915, 9843d5e | Healthcare storytelling, projected clinical landmarks, interaction tests and layout fixes   |
| Install repairs                     | 77c0e33, a1edfe6, a26f7a4          | Lockfile regeneration, dependency updates and explicit npm ci                               |
| feature/3d-ecommerce                | d832635, 6bc3c2f, 1b433de, d828924 | Shop, transition identity, bundle work and profiling                                        |
| Cached origin/demo/alovia-immersive | 0e486c1                            | Merge of commerce pull request 1                                                            |
| feature/payment-simulation          | aab1b4c                            | Extended commerce with checkout outcomes, history and tracking                              |
| feature/admin-dashboard             | 7cf36fa, 3304348, de0900e, ab49cda | Shared records, management screens, test evidence and integration of the cached demo branch |
| docs/complete-project-readme        | Based on ab49cda                   | Documentation only, pending owner review                                                    |

Feature work progressed from the healthcare baseline through commerce, payment and administration. Local exports and browser regressions validated the combined code. A historical guide describes isolated Vercel previews. The repository does not establish which preview URLs were promoted or whether a later production merge occurred. No branch was merged or published during this documentation review.

## Configuration of record

| Setting    | Value and evidence                                                                                                                           |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework  | Other / no framework detection, framework null in [vercel.json](../vercel.json)                                                              |
| Node       | Previous setup guidance targets 24.x. Local review used 26.15.1. Neither the host runtime nor production branch is pinned in the repository. |
| Install    | npm ci against lockfile version 3                                                                                                            |
| Build      | npm run build invokes next build --webpack, then npm automatically runs [static-routes.mjs](../static-routes.mjs) as postbuild               |
| Output     | out with cleanUrls enabled. [next.config.mjs](../next.config.mjs) specifies static export and unoptimized images.                            |
| Headers    | X-Robots-Tag noindex, nofollow · Referrer-Policy no-referrer · X-Content-Type-Options nosniff                                                |
| Route data | Text payloads matching the configured .txt rule receive text/x-component with UTF-8                                                          |

The reported **Invalid Version** installation failure was addressed by regenerating cross-platform metadata and enforcing a clean locked install. The repaired lock contains platform-specific packages including Linux SWC variants. Preserve it when developing on Windows. Avoid checking in a dependency tree copied from another OS. See [remaining diagnostic uncertainty](CHALLENGES.md).

The postbuild step copies nested route-segment payloads to compatible filenames when needed. Preserve generated route data and hashed assets when transferring the export. Serve extensionless paths from matching HTML. A universal rewrite to index.html can return the wrong page.

## Verification and release procedure

1. Review the intended Git commit, branch, root directory, Node setting and access controls in the hosting project. Verify the configured production branch with the owner before promoting changes.
2. Reproduce the locked install, build and [quality checks](TESTING.md). Run `node scripts/preview-export.mjs 3092` for local review. Restart the preview after rebuilding because it caches files.
3. For an authorized release, use a separate preview first. Check a deep treatment path, a product, checkout, tracking and each administrative module on direct load and reload. Inspect route payload content types and assets. Remember that preview and production origins have independent storage.
4. Record the preview URL and commit, review the role and simulation disclosures, then obtain approval before production promotion. Verify the deployed commit, navigation and headers afterward.

The supplied live URL is linked throughout the guides. During this review HTTPS checks timed out for home, shop, checkout, order history, admin access and overview. No hosted status or production revision could be verified. Local HTML existence and functional testing are independent evidence. Noindex is a crawler instruction and offers no access control.

Next 16.5.3 reported the existing experimental.viewTransition option as unrecognized. In this workspace a second lockfile in the parent directory also caused a root inference warning. Neither prevented export. No configuration was changed.
