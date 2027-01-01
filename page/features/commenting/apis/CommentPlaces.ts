import type { PageComment } from "#page/authoring/client";
import type { Tracker } from "#page/authoring/tracking";

/**
 * Where the comments stand in the page, each marked on its element.
 */
export interface CommentPlaces extends Pick<Tracker, "standingOf"> {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * What was recorded of the element of a comment here, `null` when there is none.
   */
  recordOf(id: string): PageComment["element"];
  /**
   * Whether a comment here has an element, not showing.
   */
  isAway(comment: PageComment): boolean;
  /**
   * The comments not done as they stand, those kept or dropped left out unless
   * they await their author.
   */
  listOpen(): readonly PageComment[];
  /**
   * Those an agent handled, to be kept or dropped.
   */
  listHandled(): readonly PageComment[];
  /**
   * Marks the comments as they are now, the one just started being tracked too,
   * each looked for again where the page changed.
   */
  refresh(started: PageComment | null, isPageChanged?: boolean): void;
}
