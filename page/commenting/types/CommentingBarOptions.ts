import type { PageComment } from "#page/client";
import type {
  CommentPicking,
  CommentPlaces,
  Sending,
} from "#page/commenting/apis";
import type { CommentBook } from "#page/comments";
import type { CommentList } from "#page/list";

/**
 * What the bar tells and offers of the comments, taken from its parts.
 */
export interface CommentingBarOptions {
  book: CommentBook<PageComment>;
  picking: CommentPicking;
  places: CommentPlaces;
  list: CommentList;
  sending: Sending;
  /**
   * Comments on the whole page.
   */
  onPage(): void;
}
