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
   * Adds comments, as their author last wrote them.
   */
  add(comments: readonly SavedNote[]): Promise<void>;
}
