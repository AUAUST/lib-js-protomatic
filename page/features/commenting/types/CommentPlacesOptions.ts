import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Tracker } from "#page/authoring/tracking";

export interface CommentPlacesOptions {
  book: CommentBook<PageComment>;
  tracker: Tracker;
  onOpen(id: string): void;
  /**
   * A marked element appeared or stopped showing.
   */
  onChange(): void;
}
