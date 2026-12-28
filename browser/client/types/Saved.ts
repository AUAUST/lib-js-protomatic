import type { Note, Submission } from "../../../src/notes/index.ts";

export interface Saved<Kept extends Note> {
  submissions: readonly Submission<Kept>[];
  /**
   * When each comment the agent handled had last changed, by its id.
   */
  handled: Readonly<Record<string, string>>;
  /**
   * When each comment the last Send held had last changed, by its id.
   */
  sent: Readonly<Record<string, string>>;
}
