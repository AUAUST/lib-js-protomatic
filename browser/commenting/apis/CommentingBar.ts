import type { PageComment } from "../../client/index.ts";
import type { CommentBook } from "../../comments/index.ts";
import type { CommentList } from "../../list/index.ts";
import type { CommentPlaces } from "./CommentPlaces.ts";
import type { CommentPicking } from "./CommentPicking.ts";
import type { Sending } from "./Sending.ts";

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
  onPage: () => void;
}
