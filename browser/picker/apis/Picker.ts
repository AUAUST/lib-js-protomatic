import type { Direction } from "../../elements/index.ts";
import type { Point } from "../../placing/index.ts";

export interface PickerEvents {
  /**
   * Picking began or ended.
   */
  onToggle: (picking: boolean) => void;
  /**
   * An element was picked, `at` being where the pointer is, `null` when unknown.
   */
  onPick: (element: Element, at: Point | null) => void;
}

export interface Picker {
  /**
   * The element selected while picking, `null` when none is.
   */
  selected: () => Element | null;
  start: () => void;
  stop: () => void;
  move: (direction: Direction) => void;
  /**
   * Picks the element selected, if any.
   */
  pick: () => void;
}
