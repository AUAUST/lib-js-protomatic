import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { PageState } from "../../../src/states/types/PageState.ts";
import type { Saved } from "../types/Saved.ts";
import type { CodeVersion, Submission } from "../types/Submission.ts";

export interface CommentClient {
  read: () => Promise<Saved>;
  save: (submission: Submission) => Promise<void>;
  /**
   * Keeps the state of the page beside its comment, never in it.
   */
  keepState: (id: string, state: PageState) => Promise<void>;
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
