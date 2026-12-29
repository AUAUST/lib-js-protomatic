import type { Point } from "../../placing/index.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";

/**
 * Told what the author does on the entries of a menu.
 */
export interface EntryEvents {
  onPress: (level: MenuLevel, drawn: DrawnEntry, isByKey: boolean) => void;
  /**
   * Told each move of the mouse over an entry.
   */
  onAim: (level: MenuLevel, drawn: DrawnEntry, to: Point) => void;
}
