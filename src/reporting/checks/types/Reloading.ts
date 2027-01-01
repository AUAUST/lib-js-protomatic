/**
 * What became of the pages asked to reload.
 */
export interface Reloading {
  asked: number;
  /**
   * How many came back in time.
   */
  reloaded: number;
}
