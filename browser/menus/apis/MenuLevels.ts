import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";
import type { EntryEvents } from "./EntryEvents.ts";

export interface MenuLevelsOptions extends EntryEvents {
  /**
   * Told each level before it shows, for its box to be listened to.
   */
  onAdd: (level: MenuLevel) => void;
  /**
   * Told the levels about to leave the page, the focus still in them.
   */
  onRemove: (levels: readonly MenuLevel[]) => void;
  /**
   * Told once a level opened or closed.
   */
  onMove: () => void;
}

/**
 * The row and the menus nested in it, as they open and close.
 */
export interface MenuLevels {
  /**
   * Those open, the row first.
   */
  list: () => readonly MenuLevel[];
  /**
   * How deep the focus is, -1 when it is in none.
   */
  focused: () => number;
  /**
   * Opens the row, which gives the focus back to `before` once closed.
   */
  openRow: (
    read: MenuLevel["read"],
    place: MenuPlace,
    before: Element | null,
  ) => MenuLevel;
  /**
   * Opens what an entry holds, in place of what another one of its menu does.
   */
  openNested: (level: MenuLevel, drawn: DrawnEntry) => MenuLevel | null;
  /**
   * Does so after a delay, unless a menu opens or closes meanwhile.
   */
  openLater: (level: MenuLevel, drawn: DrawnEntry, delay: number) => void;
  /**
   * Opens what an entry holds, to stay, and focuses its first entry.
   */
  enter: (level: MenuLevel, drawn: DrawnEntry) => void;
  /**
   * Forgets what was to open later.
   */
  keep: () => void;
  closeFrom: (depth: number) => void;
  /**
   * Shows the entries as they are now, each level back in its place.
   */
  refresh: () => void;
}
