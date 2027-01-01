import type { PageState } from "#exchange/types/PageState.ts";

/**
 * What describes a page as a comment was started, too long or too private
 * to join the comment.
 */
export interface KeptPage extends PageState {
  /**
   * The paths of its own files it had loaded, in order, missing where its browser
   * may have dropped some or an earlier version saved it.
   */
  loaded?: readonly string[];
  /**
   * The keys it held that the project keeps private, missing where an earlier
   * version saved it.
   */
  leftOut?: readonly string[];
}
