import type { Place } from "#project/sources/types/Place.ts";

/**
 * The places holding one trait of an element, such as its text.
 */
export interface FoundMarkup {
  trait: string;
  places: readonly Place[];
  /**
   * Whether code writes the rest of the element's text elsewhere.
   */
  isPart: boolean;
}
