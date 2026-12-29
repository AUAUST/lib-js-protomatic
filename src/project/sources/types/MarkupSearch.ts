import type { FoundMarkup } from "#project/sources/types/FoundMarkup.ts";
import type { NamingScript } from "#project/sources/types/NamingScript.ts";

export interface MarkupSearch {
  /**
   * The trait telling the element best, `null` when none does.
   */
  found: FoundMarkup | null;
  /**
   * The other traits searched, written in too many places or in none.
   */
  others: readonly FoundMarkup[];
  /**
   * Whether the page loaded the files `found` names, `null` when another server
   * wrote its markup, from files nothing tells.
   */
  isLoaded: boolean | null;
  /**
   * The scripts of the page naming the element or what holds it, the likeliest
   * to decide it first.
   */
  scripts: readonly NamingScript[];
}
