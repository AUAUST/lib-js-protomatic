import type { BarExtension } from "../ports/BarExtension.ts";

export interface Bar {
  /**
   * Gives an extension its place, after those given before.
   */
  extend: (extension: BarExtension) => void;
  /**
   * Shows what the extensions offer now.
   */
  refresh: () => void;
  /**
   * Hides the outcome told last, no longer true of what the author does since.
   */
  forgetOutcome: () => void;
  /**
   * Where the handle is, whether the bar is open or not.
   */
  bounds: () => DOMRect;
}
