import type { PageComment } from "#page/client";
import type { CommentBook } from "#page/comments";
import type { Tracker } from "#page/tracking";

export interface CommentPlacesOptions {
  book: CommentBook<PageComment>;
  tracker: Tracker;
  onOpen(id: string): void;
  /**
   * A marked element appeared or stopped showing.
   */
  onChange(): void;
}
