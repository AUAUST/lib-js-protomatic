export interface MovableOptions {
  /**
   * What the author holds to move the box.
   */
  grip: HTMLElement;
  /**
   * What the place is kept under across pages, `null` to forget it.
   */
  name: string | null;
}

export interface Movable {
  isMoved: () => boolean;
  /**
   * Puts the box back in view where the author moved it, if they did.
   */
  place: () => void;
  /**
   * Returns the box to the place it has when not moved.
   */
  reset: () => void;
}
