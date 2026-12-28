import type { Note, Submission } from "../../client/index.ts";

/**
 * Comments the server has not confirmed, by id, `null` standing for a removal.
 */
export interface Unsaved<Kept extends Note> {
  all: () => ReadonlyMap<string, Submission<Kept> | null>;
  keep: (id: string, entry: Submission<Kept> | null) => void;
  /**
   * Forgets an entry once saved, unless it changed since.
   */
  settle: (id: string, entry: Submission<Kept> | null) => void;
}
