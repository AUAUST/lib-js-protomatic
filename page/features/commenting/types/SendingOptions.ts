import type { CommentClient, PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Writer } from "#page/authoring/writing";
import type {
  CommentOpening,
  CommentPlaces,
  PageKeeper,
} from "#page/features/commenting/apis";

export interface SendingOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  client: CommentClient;
  opening: CommentOpening;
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
