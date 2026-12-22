import type { CSSProperties } from "react";

// The directory keeps its DOM node across selections for the image wipe.
// A changing React ViewTransition name on that mounted boundary leaves stale
// registrations. Pair the one rendered artwork per route at snapshot time
// instead. Hidden route trees do not participate in browser snapshots.
export function artworkStyle(familyId: string): CSSProperties {
  return { "--service-art": "alovia-art-" + familyId } as CSSProperties;
}
