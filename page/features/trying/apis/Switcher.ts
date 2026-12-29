import type { BarAction } from "#page/features/bar";

/**
 * Passes from one persona, or one variant, to another.
 */
export interface Switcher {
  /**
   * Follows what the page declares, telling it the one chosen when it does
   * not know it yet.
   */
  refresh(): void;
  /**
   * None when the page declares nothing to pass between.
   */
  actions(): readonly BarAction[];
}
