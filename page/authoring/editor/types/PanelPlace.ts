import type { Point } from "#page/interface/placing";

/**
 * Where a panel stands, to put it there again.
 */
export interface PanelPlace {
  /**
   * Where its author moved it, `null` while it follows its element.
   */
  moved: Point | null;
  /**
   * How far it stands from its element, `null` beside none.
   */
  offset: Point | null;
}
