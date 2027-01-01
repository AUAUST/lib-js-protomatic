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
   * Tells how the comments stand, `title` saying it in words. Shows `sign` at
   * rest when there is one, a dot when something `isDue`, and nothing when
   * `isHidden`, unless it alerts, keeping its place.
   */
  show(
    state: "resting" | "alert" | "busy",
    title: string,
    options?: {
      sign?: string | undefined;
      isDue?: boolean;
      isHidden?: boolean;
    },
  ): void;
}
