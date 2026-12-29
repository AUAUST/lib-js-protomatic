import type { PageComment } from "../../client/index.ts";
import type { CommentBook } from "../../comments/index.ts";
import type { Tracker } from "../../tracking/index.ts";

export interface CommentPlacesOptions {
  book: CommentBook<PageComment>;
  tracker: Tracker;
  onOpen: (id: string) => void;
  /**
   * A marked element appeared or stopped showing.
   */
  onChange: () => void;
}

/**
 * Where the comments stand in the page, each marked on its element.
 */
export interface CommentPlaces {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf: (id: string) => Element | null;
  /**
   * What was recorded of the element of a comment of this page, `null`
   * when there is none.
   */
  recordOf: (id: string) => PageComment["element"];
  /**
   * Whether a comment has an element, not showing in this page.
   */
  isAway: (comment: PageComment) => boolean;
  /**
   * The comments no agent acted on as they stand.
   */
  listOpen: () => readonly PageComment[];
  /**
   * Marks the comments as they are now, the one just started being tracked too.
   */
  refresh: (started: PageComment | null) => void;
}
