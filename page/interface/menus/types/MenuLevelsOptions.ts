import type { Dock, EntryEvents } from "#page/interface/menus/apis";
import type { MenuLevel } from "#page/interface/menus/types";

export interface MenuLevelsOptions extends EntryEvents {
  /**
   * What stands under the entries of the row, `null` when nothing.
   */
  foot(): HTMLElement | null;
  dock: Dock;
  /**
   * Told each level before it shows, for its box to be listened to.
   */
  onAdd(level: MenuLevel): void;
  /**
   * Told the levels about to leave the page, the focus still in them.
   */
  onRemove(levels: readonly MenuLevel[]): void;
  /**
   * Told once a level opened or closed.
   */
  onMove(): void;
}
