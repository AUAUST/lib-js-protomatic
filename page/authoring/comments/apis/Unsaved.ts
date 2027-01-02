import type { Note } from "#page/authoring/client";
import type { UnsavedEntry } from "#page/authoring/comments/types";

/**
 * Comments the server has not confirmed, by id. Each window saves its own, and
 * reads those of the others in the storage they share.
 */
export interface Unsaved<Kept extends Note> {
  /**
   * Those this window saves, by id.
   */
  all(): ReadonlyMap<string, UnsavedEntry<Kept>>;
  /**
   * The newest of one, whichever window holds it, `null` when none does.
   */
  newest(id: string): UnsavedEntry<Kept> | null;
  /**
   * Holds a change until the server confirms it.
   */
  keep(id: string, entry: UnsavedEntry<Kept>): void;
  /**
   * Whether the browser keeps each of them once this window is closed, which it
   * has no room for at times.
   */
  isStored(): boolean;
  /**
   * Forgets an entry once saved, unless it changed since, here or in
   * another window.
   */
  settle(id: string, entry: UnsavedEntry<Kept>): void;
}
