import type { MenuEntry } from "../types/MenuEntry.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";

export interface MenuOptions {
  /**
   * What is pressed without closing the menu, besides its entries.
   */
  around?: readonly Element[];
  /**
   * Whether it stays wherever its author presses.
   */
  isHeld?: () => boolean;
  /**
   * Whether it leaves the keys and the focus alone, and only its owner closes it.
   */
  isLasting?: boolean;
  /**
   * Told once a menu of it opened or closed, what it covers having changed.
   */
  onMove?: () => void;
  onClose?: () => void;
}

export interface Menu {
  isOpen: () => boolean;
  /**
   * Opens a row of entries, read again at each refresh, and focuses the first
   * unless told to leave the focus where it is.
   */
  open: (
    read: () => readonly MenuEntry[],
    place: MenuPlace,
    isFocused?: boolean,
  ) => void;
  /**
   * Shows the entries as they are now, what is open or pressed staying so.
   */
  refresh: () => void;
  /**
   * Closes it with all it opened, the focus back where it was unless taken.
   */
  close: () => void;
  /**
   * What each of its open menus covers, the row first.
   */
  bounds: () => readonly DOMRect[];
}
