import type { CommentClient, PageComment } from "#page/client";
import type { CommentPlaces, PageKeeper } from "#page/commenting/apis";
import type { CommentBook } from "#page/comments";
import type { Writer } from "#page/writing";

export interface SendingOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  client: CommentClient;
  keeper: PageKeeper;
  places: CommentPlaces;
  /**
   * Reads the server's comments again, failing on nothing.
   */
  reread(): Promise<void>;
  /**
   * Told as a Send begins and ends.
   */
  onChange(): void;
}
