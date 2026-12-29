/**
 * Keeps the page where its author scrolled it while its content is replaced.
 */
export interface ScrollKeeper {
  /**
   * Reads where the page is, before its content changes.
   */
  read(): void;
  /**
   * Scrolls it back there, as far as its content goes.
   */
  restore(): void;
}
