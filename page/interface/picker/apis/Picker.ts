import type { Direction } from "#page/reading/elements";

/**
 * What lets the author choose an element, the page kept from reacting.
 */
export interface Picker {
  /**
   * The element selected while picking, `null` when none is.
   */
  selected(): Element | null;
  /**
   * Takes the pointer and the keys from the page.
   */
  start(): void;
  /**
   * Gives them back to the page.
   */
  stop(): void;
  /**
   * Selects the element beside the one selected.
   */
  move(direction: Direction): void;
  /**
   * Picks the element selected, if any.
   */
  pick(): void;
}
