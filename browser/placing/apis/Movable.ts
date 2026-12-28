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
  /**
   * The author is dragging the box.
   */
  onDrag?: () => void;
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
}
