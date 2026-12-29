import type { PageComment } from "#page/client";
import type { CommentOpening } from "#page/commenting/apis";
import type { CommentBook } from "#page/comments";
import type { Tracker } from "#page/tracking";
import type { Writer } from "#page/writing";

export interface CommentPickingOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  tracker: Tracker;
  opening: CommentOpening;
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * Told as picking begins, for what covers the page to close.
   */
  onStart(): void;
  /**
   * Told once picking began or ended.
   */
  onChange(): void;
}
