/**
 * The page an address led to.
 */
export interface Reached {
  /**
   * The address its document was loaded from, redirects followed.
   */
  loadedFrom: string;
  /**
   * Its address now, which its own scripts may have rewritten since.
   */
  address: string;
  title: string;
}
