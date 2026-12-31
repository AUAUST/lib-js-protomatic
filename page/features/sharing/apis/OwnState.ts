/**
 * What this page tells the others of itself.
 */
export interface OwnState {
  /**
   * Tells it as it stands, to one that knows nothing of it.
   */
  tell(): void;
  /**
   * Tells it only when it changed.
   */
  refresh(): void;
  /**
   * Counts a change of what the server has.
   */
  change(): void;
}
