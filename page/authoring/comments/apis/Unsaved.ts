import type { Note, Submission } from "#page/authoring/client";

/**
 * Comments the server has not confirmed, by id, `null` standing for a removal.
 */
export interface Unsaved<Kept extends Note> {
  /**
   * By id, `null` standing for a removal.
   */
  all(): ReadonlyMap<string, Submission<Kept> | null>;
  /**
   * Holds a change until the server confirms it, `null` for a removal.
   */
  keep(id: string, entry: Submission<Kept> | null): void;
  /**
   * Forgets an entry once saved, unless it changed since.
   */
  settle(id: string, entry: Submission<Kept> | null): void;
}
