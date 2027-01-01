import type { Point } from "#page/interface/placing";

/**
 * Where a row opens: its first entry under a point, all of it beside a box it
 * follows, or at the bottom of the view, its groups apart.
 */
export type MenuPlace =
  | { under: Point }
  | { beside(): DOMRect }
  | { isAtBottom: true };
