import type { DrawnEntry } from "./DrawnEntry.ts";
import type { MenuEntry } from "./MenuEntry.ts";

/**
 * One of the menus open at once, each hanging from an entry of the one before.
 */
export interface MenuLevel {
  box: HTMLElement;
  read: () => readonly MenuEntry[];
  drawn: ReadonlyMap<string, DrawnEntry>;
  /**
   * What the next level hangs from.
   */
  opened: DrawnEntry | null;
  /**
   * Whether it stays once the mouse left.
   */
  isPinned: boolean;
}
