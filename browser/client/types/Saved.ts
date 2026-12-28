import type { Note } from "./Note.ts";
import type { Submission } from "./Submission.ts";

export interface Saved<Kept extends Note> {
  submissions: readonly Submission<Kept>[];
  /**
   * When each comment the agent handled had last changed, by its id.
   */
  handled: Readonly<Record<string, string>>;
}
