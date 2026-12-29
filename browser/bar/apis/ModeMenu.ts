import type { BarMode } from "../types/BarMode.ts";

export interface ModeMenuOptions {
  /**
   * What the author is in the middle of, `null` when nothing.
   */
  read: () => BarMode | null;
  /**
   * Where the handle is.
   */
  beside: () => DOMRect;
  /**
   * A screen that can be touched came or left, which `show` and sizes follow.
   */
  onTouch: () => void;
}

/**
 * What stands in for the keys and the mouse of a mode, where a screen
 * can be touched.
 */
export interface ModeMenu {
  /**
   * Opens or closes it, as the mode under way asks.
   */
  show: () => void;
  refresh: () => void;
}
