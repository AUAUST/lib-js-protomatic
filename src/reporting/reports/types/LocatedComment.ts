import type { FoundRules, MarkupSearch, RuleUses } from "#project/sources";
import type { CommentEntry } from "#reporting/reports/types/CommentEntry.ts";

/**
 * A comment with the places its element is written in, `null` when it is on the
 * whole page or the server told nothing of its files.
 */
export interface LocatedComment extends CommentEntry {
  markup: MarkupSearch | null;
  rules: FoundRules | null;
  parentRules: FoundRules | null;
  /**
   * Where the project uses each rule of its element, `null` where the server
   * told nothing of its files.
   */
  uses: readonly RuleUses[] | null;
  /**
   * The storage keys its step was kept without.
   */
  storageLeftOut: readonly string[];
}
