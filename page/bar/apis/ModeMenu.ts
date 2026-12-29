/**
 * What stands in for the keys and the mouse of a mode, where a screen
 * can be touched.
 */
export interface ModeMenu {
  /**
   * Opens or closes it, as the mode under way asks.
   */
  show(): void;
  /**
   * Draws the actions of the mode again, as their state changed.
   */
  refresh(): void;
}
