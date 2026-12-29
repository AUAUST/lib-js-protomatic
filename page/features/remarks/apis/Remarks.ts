/**
 * What the author says of Protomatic itself.
 */
export interface Remarks {
  /**
   * Shows the remarks as the server and the page have them now.
   */
  refresh(): void;
  /**
   * Reads them from the server again.
   */
  reread(): void;
}
