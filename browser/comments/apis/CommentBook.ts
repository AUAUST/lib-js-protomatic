import type { PageComment, Submission } from "../../client/index.ts";

export interface CommentBook {
  /**
   * Every comment of the project, unsaved ones included, in the order
   * they were written.
   */
  all: () => readonly PageComment[];
  /**
   * Whether the agent acted on a comment as it stands now.
   */
  isHandled: (comment: PageComment) => boolean;
  submission: (id: string) => Submission | null;
  /**
   * Whether the server lacks what is written here.
   */
  isBehind: () => boolean;
  /**
   * Whether the server did not answer when last asked.
   */
  hasFailed: () => boolean;
  /**
   * Reads the server's comments again, those not saved yet winning over them.
   */
  refresh: () => Promise<void>;
  /**
   * Keeps a comment at once, and saves it soon after.
   */
  write: (submission: Submission) => void;
  remove: (id: string) => void;
  /**
   * Saves all that is not, then tells the agent the author is done.
   */
  send: () => Promise<void>;
}
