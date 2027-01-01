import type { Tag } from "#notes";
import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

export interface EntriesOptions extends Pick<
  CommentBook<PageComment>,
  "answeredUpTo" | "readExchange"
> {
  /**
   * A comment as it is kept now, `null` when it is not.
   */
  readCurrent(id: string): PageComment | null;
  /**
   * The tags to offer, in order.
   */
  listTags(): readonly Tag[];
}
