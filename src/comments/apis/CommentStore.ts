import type {
  CommentFile,
  Handled,
  Reported,
  Sent,
  Submission,
} from "#comments/types";
import type { SourceScope } from "#sources";

export interface CommentStore {
  read(): Promise<CommentFile>;
  save(submission: Submission): Promise<void>;
  remove(id: string): Promise<void>;
  /**
   * Tells the agent the author is done, and where the pages' files are.
   */
  send(scope: SourceScope): Promise<void>;
  /**
   * The last Send, `null` before the first.
   */
  readSent(): Promise<Sent | null>;
  readScope(): Promise<SourceScope | null>;
  /**
   * What the last report held, `null` before the first.
   */
  readReported(): Promise<Reported | null>;
  /**
   * The comments the agent handled, none before the first.
   */
  readHandled(): Promise<Handled>;
  /**
   * Marks comments as handled, each as last reported, so that what its author
   * changed since stays open. Answers the ids it does not hold, marking none
   * when there is any.
   */
  handle(ids: readonly string[]): Promise<readonly string[]>;
  saveReported(reported: Reported): Promise<void>;
}
