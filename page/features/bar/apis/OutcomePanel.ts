import type { BarOutcome } from "#page/features/bar/types";

/**
 * How an action ended, told beside the menus.
 */
export interface OutcomePanel {
  /**
   * The panel, hidden while no outcome is told.
   */
  element: HTMLElement;
  /**
   * The CSS drawing it.
   */
  style: string;
  /**
   * Tells an outcome, or hides the last one when `null`.
   */
  tell(told: BarOutcome | null): void;
  /**
   * Puts it away from all the menus cover now.
   */
  place(): void;
}
