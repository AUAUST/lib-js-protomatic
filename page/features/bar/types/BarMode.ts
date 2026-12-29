import type { BarAction } from "#page/features/bar/types/BarAction.ts";

/**
 * What the author is in the middle of, away from the bar.
 */
export interface BarMode {
  /**
   * What the handle tells of it, a click on it leaving it.
   */
  title: string;
  /**
   * What stands in for the keys and the mouse, where a screen can be touched.
   */
  actions: readonly BarAction[];
  leave(): void;
}
