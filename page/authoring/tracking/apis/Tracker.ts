import type { PageComment } from "#page/authoring/client";
import type { Standing } from "#page/authoring/tracking/types";

/**
 * What knows the element each comment stands on.
 */
export interface Tracker {
  /**
   * The element of a comment, `null` when it is gone, on another page or in
   * a variant not shown.
   */
  elementOf(id: string): Element | null;
  /**
   * Where a comment is, on an element showing or not.
   */
  standingOf(comment: PageComment): Standing;
  /**
   * The comments left on an element, in the order they were written.
   */
  commentsOn(element: Element): readonly PageComment[];
  /**
   * Tells where a comment stands before the page changes.
   */
  place(id: string, element: Element): void;
  /**
   * Takes these comments, looking for the elements of those not looked for since
   * the variant shown changed, or of all once the page did.
   */
  refresh(comments: readonly PageComment[], isPageChanged: boolean): void;
}
