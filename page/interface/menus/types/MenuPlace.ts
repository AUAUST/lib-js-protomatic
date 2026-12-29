import type { Point } from "#page/interface/placing";

/**
 * Where a row opens: its first entry under a point, or all of it beside a box,
 * followed as it moves.
 */
export type MenuPlace = { under: Point } | { beside(): DOMRect };
