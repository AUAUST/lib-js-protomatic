import type { DrawnEntry } from "#page/interface/menus/types/DrawnEntry.ts";
import type { MenuEntry } from "#page/interface/menus/types/MenuEntry.ts";

/**
 * One of the menus open at once, each hanging from an entry of the one before.
 */
export interface MenuLevel {
  box: HTMLElement;
  read(): readonly MenuEntry[];
  drawn: ReadonlyMap<string, DrawnEntry>;
  /**
   * What stands under its entries, `null` when nothing.
   */
  foot: HTMLElement | null;
  /**
   * What the next level hangs from.
   */
  opened: DrawnEntry | null;
  /**
   * Whether it stays once the mouse left.
   */
  isPinned: boolean;
}
