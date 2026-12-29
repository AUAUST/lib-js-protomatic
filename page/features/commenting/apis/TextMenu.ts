import type { Point } from "#page/interface/placing";

/**
 * The choice of what a text already written is, on a picked element.
 */
export interface TextMenu {
  /**
   * Opens for a comment and its element, its first entry at a point, or on the
   * element when `null`.
   */
  open(id: string, element: Element, at: Point | null): void;
  /**
   * Leaves the text as the first of its choices, when it is open.
   */
  close(): void;
  /**
   * Shows the element where it is now.
   */
  refresh(): void;
}
