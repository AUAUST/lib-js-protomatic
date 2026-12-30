import type { Point } from "#page/interface/placing/types";

/**
 * A panel its author can drag away, where it then stays.
 */
export interface Movable {
  /**
   * Where its author moved it, `null` while its default place holds.
   */
  moved(): Point | null;
  /**
   * Makes the grip the box holds now ready, and puts the box back in view where
   * the author moved it, if they did, or where its styles put it, if asked to.
   */
  place(): void;
  /**
   * Puts the box where its author had moved it, `null` for the place it
   * has when not moved.
   */
  move(to: Point | null): void;
}
