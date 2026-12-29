import type { MenuEntry } from "#page/interface/menus/types/MenuEntry.ts";

/**
 * An entry of an open menu, with what shows it.
 */
export interface DrawnEntry {
  entry: MenuEntry;
  /**
   * Holds its button, and the one aside if any.
   */
  item: HTMLElement;
  button: HTMLButtonElement;
  words: Text;
}
