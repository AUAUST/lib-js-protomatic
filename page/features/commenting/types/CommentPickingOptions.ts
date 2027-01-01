import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Tracker } from "#page/authoring/tracking";
import type { Writer } from "#page/authoring/writing";
import type { CommentOpening, Draft } from "#page/features/commenting/apis";
import type { OpenPages } from "#page/features/sharing";

export interface CommentPickingOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  tracker: Tracker;
  opening: CommentOpening;
  draft: Draft;
  pages: OpenPages;
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * Told as picking begins, for what covers the page to close.
   */
  onStart(): void;
  /**
   * Told as another element is selected while picking, or none.
   */
  onSelect(): void;
  /**
   * Told once picking began or ended.
   */
  onChange(): void;
}
