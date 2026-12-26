import type { Submission } from "../types/Submission.ts";

export interface CommentClient {
  read: () => Promise<readonly Submission[]>;
  save: (submission: Submission) => Promise<void>;
  remove: (id: string) => Promise<void>;
  /**
   * Tells the agent the author is done.
   */
  send: () => Promise<void>;
}
