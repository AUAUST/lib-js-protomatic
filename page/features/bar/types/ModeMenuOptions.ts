import type { BarMode } from "#page/features/bar/types";

export interface ModeMenuOptions {
  /**
   * What the author is in the middle of, `null` when nothing.
   */
  read(): BarMode | null;
  /**
   * Where the handle is.
   */
  beside(): DOMRect;
  /**
   * A screen that can be touched came or left, which `show` and sizes follow.
   */
  onTouch(): void;
}
