import type { PageError } from "#exchange";
import type {
  EditCheck,
  EditError,
  Reloading,
  ReportedSend,
} from "#reporting/checks/types";

/**
 * Follows the edits made since comments were reported.
 */
export interface EditWatch {
  /**
   * Hears what the server tells its pages. To call once every plugin is set up,
   * so as to hear it before one holding it back.
   */
  listen(): void;
  /**
   * Has the comments the Send reports new or rewritten start from the files
   * and page as they stand, both read once it resolves. The others keep
   * the start they had.
   */
  start(send: ReportedSend): Promise<void>;
  /**
   * Takes what a page measured for the request of this id.
   */
  answer(id: string, measure: unknown): void;
  /**
   * Answers once the last edit has reached the page, asked for the elements of
   * `comments`, those left stale reloaded first.
   */
  check(comments: readonly string[]): Promise<EditCheck>;
  /**
   * Has the pages open now reload.
   */
  reload(): Promise<Reloading>;
  /**
   * Finds where each error of a page was written, those already there at the
   * report left out as `null`.
   */
  locate(errors: readonly PageError[]): Promise<readonly (EditError | null)[]>;
}
