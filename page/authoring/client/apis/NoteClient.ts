import type { Note, Removal, Submission } from "#notes";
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
   * Resolves once the server has it or a newer version, rejects otherwise.
   */
  save(submission: Submission<Kept>): Promise<void>;
  /**
   * Resolves once the server has it removed or a newer version, rejects otherwise.
   */
  remove(id: string, removal: Removal): Promise<void>;
}
