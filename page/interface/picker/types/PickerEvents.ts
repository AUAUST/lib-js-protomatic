import type { Point } from "#page/interface/placing";

export interface PickerEvents {
  /**
   * Picking began or ended.
   */
  onToggle(picking: boolean): void;
  /**
   * An element was picked, `at` being where the pointer is, `null` when unknown.
   */
  onPick(element: Element, at: Point | null): void;
}
