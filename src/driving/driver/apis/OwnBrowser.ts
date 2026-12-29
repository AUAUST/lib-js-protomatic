import type { BrowserContext } from "playwright-core";

/**
 * A browser of this process alone, no session of the browser tool reaching it.
 */
export interface OwnBrowser {
  /**
   * Opens a context sharing nothing with another, the layer kept out of its pages
   * and `scripts` run in each before its own.
   */
  openContext(scripts: readonly string[]): Promise<BrowserContext>;
  /**
   * Ends it at once, asking none of its pages.
   */
  kill(): Promise<void>;
}
