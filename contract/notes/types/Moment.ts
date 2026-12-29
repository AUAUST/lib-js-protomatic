/**
 * What the page showed when its author began to write, `null` where
 * it is not told.
 */
export interface Moment {
  window: { width: number; height: number } | null;
  scroll: { x: number; y: number } | null;
  colorScheme: "light" | "dark" | null;
  /**
   * The dialog or popover open last, by name.
   */
  dialog: string | null;
  /**
   * Who its author played, by name.
   */
  persona: string | null;
  /**
   * The layout shown, by name.
   */
  variant: string | null;
}
