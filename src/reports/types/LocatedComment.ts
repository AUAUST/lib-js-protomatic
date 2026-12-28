import type { CommentEntry } from "#reports/types/CommentEntry.ts";
import type { FoundRules, MarkupSearch } from "#sources";

/**
 * A comment with what its page left out, and the places its element is written in,
 * `null` when it is on the whole page or the server told nothing of its files.
 */
export interface LocatedComment extends CommentEntry {
  markup: MarkupSearch | null;
  rules: FoundRules | null;
  parentRules: FoundRules | null;
  /**
   * The storage keys its step was kept without.
   */
  leftOut: readonly string[];
}
