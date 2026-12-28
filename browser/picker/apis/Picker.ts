import type { Direction } from "../../elements/index.ts";

export interface PickerEvents {
  /**
   * Picking began or ended.
   */
  onToggle: (picking: boolean) => void;
  onPick: (element: Element) => void;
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
