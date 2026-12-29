import type { Answers } from "#exchange";
import type { SavedNote } from "#notes";
import type { PassedOn } from "#records/comments/types";

/**
 * Which comments passed on were told to whoever waits for them alone.
 */
export interface PassedOnLog {
  /**
   * `null` before the first.
   */
  read(): Promise<PassedOn | null>;
  /**
   * Adds comments, as they were passed on.
   */
  add(comments: readonly SavedNote[], answers: Answers): Promise<void>;
}
