/**
 * A panel its author can drag away, where it then stays.
 */
export interface Movable {
  /**
   * Whether its author moved it, rather than its default place holding.
   */
  isMoved(): boolean;
  /**
   * Makes the grip the box holds now ready, and puts the box back in view where
   * the author moved it, if they did.
   */
  place(): void;
  /**
   * Returns the box to the place it has when not moved.
   */
  reset(): void;
}
