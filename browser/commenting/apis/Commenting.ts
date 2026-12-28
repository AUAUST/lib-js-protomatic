import type { LayerState } from "../../../src/remarks/types/LayerState.ts";

export interface Commenting {
  /**
   * Shows the comments as the page and the server have them now.
   */
  refresh: () => void;
  /**
   * What the layer shows, its build aside.
   */
  readLayer: () => Omit<LayerState, "build">;
  /**
   * Leaves picking and closes the list.
   */
  makeRoom: () => void;
}
