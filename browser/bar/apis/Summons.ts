export interface SummonsOptions {
  /**
   * The button the bar opens on.
   */
  main: () => HTMLElement | null;
  /**
   * Whether an action of the bar listens to this key, pressed with `Alt`.
   */
  isShortcut: (code: string) => boolean;
}

/**
 * The author calling the bar to where they are looking.
 */
export interface Summons {
  /**
   * Sends the bar back to its place, the focus to where it was unless taken.
   */
  leave: () => void;
  /**
   * Keeps the bar brought while an action runs, wherever its author presses.
   */
  hold: () => void;
  /**
   * Lets the next press outside send the bar back.
   */
  release: () => void;
}
