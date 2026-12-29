import type { Point } from "#page/interface/placing";

/**
 * The menu of a picked element, holding what can be left on it.
 */
export interface ElementMenu {
  /**
   * Opens on a comment and its element, its first entry at a point, or on the
   * element when `null`.
   */
  open(id: string, element: Element, at: Point | null): void;
  /**
   * Does nothing when it is closed already.
   */
  close(): void;
  /**
   * Shows the comment as it is now.
   */
  refresh(): void;
}
