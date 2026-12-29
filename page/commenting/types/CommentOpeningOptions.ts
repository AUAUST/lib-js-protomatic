import type { CommentClient, PageComment } from "#page/client";
import type { CommentPlaces, PageKeeper } from "#page/commenting/apis";
import type { Tracker } from "#page/tracking";
import type { Writer } from "#page/writing";

export interface CommentOpeningOptions {
  writer: Writer<PageComment>;
  tracker: Tracker;
  client: CommentClient;
  keeper: PageKeeper;
  places: CommentPlaces;
  /**
   * Told before a comment is started or opened, for what covers it to close.
   */
  onOpen(): void;
}
