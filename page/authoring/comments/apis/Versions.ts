import type { Note, Submission } from "#page/authoring/client";
import type { UnsavedEntry } from "#page/authoring/comments/types";

/**
 * The comments as the server had them last, under what it may lack.
 */
export interface Versions<Kept extends Note> {
  /**
   * Every comment, those this window saves winning over the server's, in the
   * order they were written.
   */
  submissions(): readonly Submission<Kept>[];
  /**
   * The newest version of one, another window holding it unsaved included,
   * `null` when there is none.
   */
  submission(id: string): Submission<Kept> | null;
  /**
   * What another window holds of one, `null` when this one has none older.
   */
  newerElsewhere(id: string): UnsavedEntry<Kept> | null;
  /**
   * Counts one the server confirmed, unless it is known to have a newer one.
   */
  confirm(id: string, entry: UnsavedEntry<Kept>): void;
  /**
   * Replaces what the server had, forgetting what it has a newer version of
   * though it did not take it.
   */
  replace(submissions: readonly Submission<Kept>[]): void;
}
