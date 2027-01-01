import type { GivenAnswer } from "#exchange/types/GivenAnswer.ts";

/**
 * What an agent last said of a comment.
 */
export interface Answer extends GivenAnswer {
  /**
   * Those it replaced that held a note or told an edit, in order, missing
   * where there is none.
   */
  earlier?: readonly GivenAnswer[];
}
