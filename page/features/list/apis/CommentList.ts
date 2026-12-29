import type { PageComment } from "#page/authoring/client";

/**
 * The panel listing the comments of every page.
 */
export interface CommentList {
  /**
   * Whether it shows.
   */
  isOpen(): boolean;
  /**
   * Shows the list or hides it, as `open` says.
   */
  toggle(open: boolean): void;
  /**
   * Replaces every comment listed.
   */
  show(comments: readonly PageComment[]): void;
}
