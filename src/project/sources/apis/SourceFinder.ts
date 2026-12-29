import type { MatchedRule } from "#notes";
import type {
  ElementTraits,
  FoundRules,
  MarkupSearch,
  RuleUses,
} from "#project/sources/types";

/**
 * Reads each file once, so it answers for the moment it was created.
 */
export interface SourceFinder {
  /**
   * Finds rules read in the page at `address`.
   */
  findRules(
    rules: readonly MatchedRule[],
    address: string,
  ): Promise<FoundRules>;
  /**
   * Finds where an element of the page at `address` is written.
   */
  findMarkup(element: ElementTraits, address: string): Promise<MarkupSearch>;
  /**
   * Finds the files of the project using the rules of a selector read in a page.
   */
  findUses(selector: string): Promise<RuleUses>;
}
