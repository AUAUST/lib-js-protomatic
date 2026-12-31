import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type {
  CommentPicking,
  CommentPlaces,
  Draft,
  Sending,
} from "#page/features/commenting/apis";
import type { CommentList } from "#page/features/list";
import type { OpenPages } from "#page/features/sharing";

/**
 * What the bar tells and offers of the comments, taken from its parts.
 */
export interface CommentingBarOptions {
  book: CommentBook<PageComment>;
  picking: CommentPicking;
  places: CommentPlaces;
  list: CommentList;
  sending: Sending;
  draft: Draft;
  pages: OpenPages;
  /**
   * Comments on the whole page.
   */
  onPage(): void;
}
