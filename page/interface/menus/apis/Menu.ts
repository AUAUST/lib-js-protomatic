import type { MenuEntry, MenuPlace } from "#page/interface/menus/types";

/**
 * A row of entries and the menus nested in them.
 */
export interface Menu {
  /**
   * Whether its first row shows.
   */
  isOpen(): boolean;
  /**
   * Opens a row of entries, read again at each refresh, and focuses the first
   * unless told to leave the focus where it is.
   */
  open(
    read: () => readonly MenuEntry[],
    place: MenuPlace,
    isFocused?: boolean,
  ): void;
  /**
   * Shows the entries as they are now, what is open or pressed staying so.
   */
  refresh(): void;
  /**
   * Closes it with all it opened, the focus back where it was unless taken.
   */
  close(): void;
  /**
   * What each of its open menus covers, the row first.
   */
  bounds(): readonly DOMRect[];
}
