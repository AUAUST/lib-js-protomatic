import type { Point } from "../utils/readPoint.ts";

export interface MovableOptions {
  /**
   * What the author holds to move the box, asked for each time, as the
   * page may redraw it.
   */
  grip: () => HTMLElement;
  /**
   * What the place is kept under across pages, `null` to forget it.
   */
  name: string | null;
}

export interface Movable {
  isMoved: () => boolean;
  /**
   * Makes the grip the box holds now ready, and puts the box back in view where
   * the author moved it, if they did.
   */
  place: () => void;
  /**
   * Returns the box to the place it has when not moved.
   */
  reset: () => void;
  /**
   * Puts the box in view at a point until it is sent back, moves meanwhile
   * leaving the place kept as it is.
   */
  bring: (point: Point) => void;
  sendBack: () => void;
}
