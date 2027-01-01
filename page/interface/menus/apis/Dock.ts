import type { MenuLevel } from "#page/interface/menus/types";

/**
 * The row of a menu while its foot is written in on a phone: a sheet right above
 * the keyboard, the page dimmed under it.
 */
export interface Dock {
  /**
   * What dims the page, kept from it: a tap there ends the writing.
   */
  dim: HTMLElement;
  /**
   * Makes the row a sheet while its foot is written in, telling whether it is
   * one, and gives the page back once it is not. `null` when no row shows.
   */
  put(row: MenuLevel | null): boolean;
}
