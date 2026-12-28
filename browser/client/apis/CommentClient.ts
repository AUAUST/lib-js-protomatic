import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { KeptPage } from "../../../src/states/types/KeptPage.ts";
import type { Saved } from "../types/Saved.ts";
import type { CodeVersion, Submission } from "../types/Submission.ts";

export interface CommentClient {
  read: () => Promise<Saved>;
  save: (submission: Submission) => Promise<void>;
  /**
   * Keeps what describes the page beside its comment, never in it.
   */
  keepPage: (id: string, page: KeptPage) => Promise<void>;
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
