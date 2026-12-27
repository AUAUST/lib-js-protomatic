import type { Place } from "#sources/types/Place.ts";

/**
 * The places holding one trait of an element, such as its text.
 */
export interface FoundMarkup {
  trait: string;
  places: readonly Place[];
}
