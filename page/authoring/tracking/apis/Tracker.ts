import type { PageComment } from "#page/authoring/client";

/**
 * What knows the element each comment stands on.
 */
export interface Tracker {
  /**
   * The element of a comment, `null` when it is gone or on another page.
   */
  elementOf(id: string): Element | null;
  /**
   * The comments left on an element, in the order they were written.
   */
  commentsOn(element: Element): readonly PageComment[];
  /**
   * Tells where a comment stands before the page changes.
   */
  place(id: string, element: Element): void;
  /**
   * Looks again for the elements of these comments.
   */
  refresh(comments: readonly PageComment[]): void;
}
