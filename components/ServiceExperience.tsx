"use client";

import dynamic from "next/dynamic";

// Next includes the catch-all page entry on sibling routes in the export.
// Keep its clinical animation imports behind client boundaries so checkout
// and product pages don't download ScrollTrigger. Preserve Stage's SSR.
export const Stage = dynamic(() => import("./Stage").then((m) => m.Stage));
export const ScrollArt = dynamic(
  () => import("./Stage").then((m) => m.ScrollArt),
  { ssr: false },
);
