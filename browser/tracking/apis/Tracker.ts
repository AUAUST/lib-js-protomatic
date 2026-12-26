import type { PageComment } from "../../client/index.ts";

export interface Tracker {
  /**
   * The element of a comment, `null` when it is gone or on another page.
   */
  elementOf: (id: string) => Element | null;
  /**
   * The comment left on an element, if any.
   */
  commentOn: (element: Element) => PageComment | null;
  /**
   * Tells where a comment stands before the page changes.
   */
  place: (id: string, element: Element) => void;
  /**
   * Looks again for the elements of these comments.
   */
  refresh: (comments: readonly PageComment[]) => void;
}
