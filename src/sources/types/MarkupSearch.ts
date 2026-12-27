import type { FoundMarkup } from "#sources/types/FoundMarkup.ts";

export interface MarkupSearch {
  /**
   * The trait telling the element best, `null` when none does.
   */
  found: FoundMarkup | null;
  /**
   * The other traits searched, written in too many places or in none.
   */
  others: readonly FoundMarkup[];
}
