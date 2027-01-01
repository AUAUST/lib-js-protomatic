import type { MenuPlace } from "#page/interface/menus";

/**
 * The menu of all the bar offers.
 */
export interface ActionMenu {
  /**
   * Opens it at a place, its field focused if `isWriting`, the focus left where
   * it is if not, or closes it when it is open.
   */
  toggle(place: MenuPlace, isWriting: boolean): void;
  /**
   * Does nothing when it is closed already.
   */
  close(): void;
  /**
   * Draws its actions again, as their state changed.
   */
  refresh(): void;
  /**
   * The boxes it covers in the view, none when closed.
   */
  bounds(): readonly DOMRect[];
  /**
   * Whether an action it offers has this key as its shortcut.
   */
  hasShortcut(code: string): boolean;
}
