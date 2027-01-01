import type { BarExtension } from "#page/features/bar/ports";
import type { BarAction } from "#page/features/bar/types";

/**
 * The bar, whose handle stays in view once it closes, unless its author hides it.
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
   * Shows what stands in for the keys and the mouse as it is now, and only that.
   */
  refreshMode(): void;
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
   * What hides the handle at rest or shows it again, for an extension to place.
   */
  restActions(): readonly BarAction[];
}
