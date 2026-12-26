import type { CodeVersion, Submission } from "../types/Submission.ts";

export interface CommentClient {
  read: () => Promise<readonly Submission[]>;
  save: (submission: Submission) => Promise<void>;
  remove: (id: string) => Promise<void>;
  readVersion: () => Promise<CodeVersion | null>;
  /**
   * Tells the agent the author is done.
   */
  send: () => Promise<void>;
}
