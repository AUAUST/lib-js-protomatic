import type { SavedNote } from "#notes";
import type { TagCount } from "#records/tags/types";

/**
 * The tags of every comment sent, kept beside the remarks on Protomatic.
 */
export interface TagStore {
  /**
   * Counts comments, each once however many times it is sent, those counted
   * before staying so once they are removed.
   */
  count(comments: readonly SavedNote[]): Promise<void>;
  /**
   * The tags used, the most used first.
   */
  list(): Promise<readonly TagCount[]>;
}
