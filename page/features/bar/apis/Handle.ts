/**
 * All that shows of the layer until its author calls it.
 */
export interface Handle {
  /**
   * The button opening the bar.
   */
  element: HTMLButtonElement;
  /**
   * The CSS drawing it.
   */
  style: string;
  /**
   * Tells how the comments stand, `title` saying it in words. At rest, shows
   * `sign` when there is one.
   */
  show(state: "resting" | "alert" | "busy", title: string, sign?: string): void;
}
