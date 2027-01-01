import type { ExchangeEntry } from "#exchange";
import type { PageComment } from "#notes";

/**
 * A comment as a report tells it.
 */
export interface CommentEntry extends PageComment {
  /**
   * What was said of it since its first answer, in order.
   */
  exchange: readonly ExchangeEntry[];
  /**
   * Whether it is kept or dropped, `null` when neither.
   */
  judged: "keep" | "drop" | null;
  /**
   * The choice told before and taken back since, `null` when none is.
   */
  takenBack: "keep" | "drop" | null;
  /**
   * Whether it stands as done, needing no answer.
   */
  isDone: boolean;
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
