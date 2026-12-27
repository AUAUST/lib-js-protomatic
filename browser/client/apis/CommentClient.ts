import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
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
  /**
   * Answers the server's request of this id with what the page shows.
   */
  answer: (request: string, measure: PageMeasure) => Promise<void>;
}
