import type { EditCheck } from "#checks/types";

/**
 * Follows the edits made since comments were reported.
 */
export interface EditWatch {
  /**
   * Starts over from the files and page as they stand.
   */
  start(comments: readonly string[]): Promise<void>;
  /**
   * Takes what a page measured for the request of this id.
   */
  answer(id: string, measure: unknown): void;
  /**
   * Answers once the last edit has reached the page.
   */
  check(): Promise<EditCheck>;
}
