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
   * What brings it to its end, before leaving it where a screen can be touched.
   */
  ending: BarAction;
  /**
   * What stands in for the other keys and the mouse there.
   */
  actions: readonly BarAction[];
  leave(): void;
}
