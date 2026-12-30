import type {
  DrawnEntry,
  MenuLevel,
  PressSource,
} from "#page/interface/menus/types";
import type { Point } from "#page/interface/placing";

/**
 * Told what the author does on the entries of a menu.
 */
export interface EntryEvents {
  /**
   * Told an entry pressed.
   */
  onPress(level: MenuLevel, drawn: DrawnEntry, by: PressSource): void;
  /**
   * Told each move of the mouse over an entry.
   */
  onAim(level: MenuLevel, drawn: DrawnEntry, to: Point): void;
}
