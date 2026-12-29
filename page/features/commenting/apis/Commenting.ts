import type { LayerState } from "#notes";

/**
 * What the layer reaches of commenting once it runs.
 */
export interface Commenting {
  /**
   * Shows the comments as the page and the server have them now.
   */
  refresh(): void;
  /**
   * Reads them from the server again.
   */
  reread(): void;
  /**
   * What the layer shows, its build aside.
   */
  readLayer(): Omit<LayerState, "build">;
  /**
   * Leaves picking and closes the list.
   */
  makeRoom(): void;
}
