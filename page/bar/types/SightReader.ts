import type { Point } from "#page/placing";

/**
 * Where the author is looking: at their mouse, or `null` when only at the screen.
 */
export type SightReader = () => Point | null;
