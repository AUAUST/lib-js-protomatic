import type { Submission } from "./Submission.ts";

export interface Saved {
  submissions: readonly Submission[];
  /**
   * When each comment the agent handled had last changed, by its id.
   */
  handled: Readonly<Record<string, string>>;
}
