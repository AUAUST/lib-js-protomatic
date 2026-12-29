import type { Note, Submission } from "#notes";
import type { Saved } from "#page/authoring/client/types";

/**
 * One store of the server, whatever is written in it.
 */
export interface NoteClient<Kept extends Note> {
  /**
   * Rejects when the server does not answer.
   */
  read(): Promise<Saved<Kept>>;
  /**
   * Resolves once the server confirmed it, rejects otherwise.
   */
  save(submission: Submission<Kept>): Promise<void>;
  /**
   * Resolves once the server confirmed it, rejects otherwise.
   */
  remove(id: string): Promise<void>;
}
