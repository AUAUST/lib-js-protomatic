/**
 * What the page showed when its author began to write.
 */
export interface Moment {
  window: { width: number; height: number };
  scroll: { x: number; y: number };
  colorScheme: "light" | "dark";
  /**
   * The dialog or popover open last, by name.
   */
  dialog: string | null;
}

/**
 * What is kept of anything written in the layer, whatever it is about.
 */
export interface Note extends Moment {
  id: string;
  visit: string;
  /**
   * The path of the page it was left on.
   */
  page: string;
  /**
   * Its author has not closed it yet, so it may stop short.
   */
  draft: boolean;
  /**
   * When it was first written, and last changed.
   */
  written: string;
  changed: string;
}
