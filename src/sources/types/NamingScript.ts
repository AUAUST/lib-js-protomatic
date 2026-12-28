import type { Place } from "#sources/types/Place.ts";

export interface NamingScript {
  place: Place;
  /**
   * The names it writes, the most telling first.
   */
  traits: readonly string[];
}
