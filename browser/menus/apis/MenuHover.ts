import type { Point } from "../../placing/index.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";

/**
 * What the mouse opens and closes by moving alone.
 */
export interface MenuHover {
  /**
   * Opens what the entry holds, later when the mouse may only cross it on its
   * way to the menu already open.
   */
  aim: (level: MenuLevel, drawn: DrawnEntry, to: Point) => void;
  /**
   * Closes what hovering opened once the mouse stayed out.
   */
  leave: () => void;
  /**
   * Keeps what the mouse was leaving.
   */
  stay: () => void;
}
