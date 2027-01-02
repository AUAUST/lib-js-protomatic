import type { CommentClient, PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { TextStore } from "#page/authoring/keeping";
import type { Tracker } from "#page/authoring/tracking";
import type { Writer } from "#page/authoring/writing";
import type { CommentPlaces, PageKeeper } from "#page/features/commenting/apis";

export interface CommentOpeningOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  tracker: Tracker;
  client: CommentClient;
  tab: TextStore;
  keeper: PageKeeper;
  places: CommentPlaces;
  /**
   * Resolves once the page draws the variant of that name.
   */
  showVariant(name: string): Promise<void>;
  /**
   * Told before a comment is started or opened, for what covers it to close.
   */
  onOpen(): void;
}
