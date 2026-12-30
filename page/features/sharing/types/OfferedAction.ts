import type { BarAction } from "#page/features/bar";

/**
 * An action of a page as told to the shared bar, which no function crosses.
 */
export interface OfferedAction extends Omit<
  BarAction,
  "actions" | "aside" | "gathering" | "onType" | "run"
> {
  actions?: readonly OfferedAction[];
  aside?: { text: string; label: string };
  /**
   * Whether all its page holds is handed over, missing when it acts for
   * its page alone.
   */
  isGathered?: boolean;
  isRun: boolean;
  isTyped: boolean;
}
