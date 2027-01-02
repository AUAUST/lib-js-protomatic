import type { TextStore } from "#page/authoring/keeping/types/TextStore.ts";

/**
 * Where the texts of the author stay until the server has them.
 */
export interface Keeping {
  /**
   * What all the pages of the author read, kept once they are closed.
   */
  browser: TextStore;
  /**
   * What one tab finds again after a reload.
   */
  tab: TextStore;
  /**
   * Whether an agent tries the layer: nothing written leaves the page,
   * nor outlives it.
   */
  isTrial: boolean;
}
