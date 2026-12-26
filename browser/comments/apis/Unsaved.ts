import type { Submission } from "../../client/index.ts";

/**
 * Comments the server has not confirmed, by id, `null` standing for a removal.
 */
export interface Unsaved {
  all: () => ReadonlyMap<string, Submission | null>;
  keep: (id: string, entry: Submission | null) => void;
  /**
   * Forgets an entry once saved, unless it changed since.
   */
  settle: (id: string, entry: Submission | null) => void;
}
