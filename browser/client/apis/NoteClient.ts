import type { Note } from "../../../src/notes/index.ts";
import type { Saved } from "../types/Saved.ts";
import type { Submission } from "../../../src/notes/index.ts";

/**
 * One store of the server, whatever is written in it.
 */
export interface NoteClient<Kept extends Note> {
  read: () => Promise<Saved<Kept>>;
  save: (submission: Submission<Kept>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}
