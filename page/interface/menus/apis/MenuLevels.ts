import type {
  DrawnEntry,
  MenuLevel,
  MenuPlace,
} from "#page/interface/menus/types";

/**
 * The row and the menus nested in it, as they open and close.
 */
export interface MenuLevels {
  /**
   * Those open, the row first.
   */
  list(): readonly MenuLevel[];
  /**
   * How deep the focus is, -1 when it is in none.
   */
  focused(): number;
  /**
   * Opens the row, which gives the focus back to `before` once closed.
   */
  openRow(
    read: MenuLevel["read"],
    place: MenuPlace,
    before: Element | null,
  ): MenuLevel;
  /**
   * Opens what an entry holds, in place of what another one of its menu does.
   */
  openNested(level: MenuLevel, drawn: DrawnEntry): MenuLevel | null;
  /**
   * Does so after a delay, unless a menu opens or closes meanwhile.
   */
  openLater(level: MenuLevel, drawn: DrawnEntry, delay: number): void;
  /**
   * Opens what an entry holds, to stay, and focuses its first entry.
   */
  enter(level: MenuLevel, drawn: DrawnEntry): void;
  /**
   * Forgets what was to open later.
   */
  keep(): void;
  /**
   * Closes the level at `depth`, the first being 0, and those after it.
   */
  closeFrom(depth: number): void;
  /**
   * Shows the entries as they are now, each level back in its place.
   */
  refresh(): void;
  /**
   * Puts each level in its place again, the view or what it stands by
   * having moved.
   */
  place(): void;
}
