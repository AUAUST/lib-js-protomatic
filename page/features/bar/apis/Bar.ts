import type { BarExtension } from "#page/features/bar/ports";

/**
 * The bar, whose handle stays in view once it closes.
 */
export interface Bar {
  /**
   * Gives an extension its place, after those given before.
   */
  extend(extension: BarExtension): void;
  /**
   * Shows what the extensions offer now.
   */
  refresh(): void;
  /**
   * Does nothing when only its handle shows.
   */
  close(): void;
  /**
   * Hides the outcome told last, no longer true of what the author does since.
   */
  forgetOutcome(): void;
  /**
   * Where the handle is, whether the bar is open or not.
   */
  bounds(): DOMRect;
  /**
   * Hides the handle and all it opens while another bar stands for this one,
   * `bounds` staying the same.
   */
  hide(isHidden: boolean): void;
}
