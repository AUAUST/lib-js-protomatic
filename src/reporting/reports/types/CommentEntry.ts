import type { Answer } from "#exchange";
import type { PageComment } from "#notes";

/**
 * A comment as a report tells it.
 */
export interface CommentEntry extends PageComment {
  /**
   * `null` when none stands.
   */
  answer: Answer | null;
  /**
   * The page and what it showed, in one line each.
   */
  address: string;
  moment: string;
  /**
   * What the project adds of its session, its visit and itself.
   */
  told: readonly string[];
}
