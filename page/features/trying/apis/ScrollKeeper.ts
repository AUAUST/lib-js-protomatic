/**
 * Keeps the page where its author scrolled it while its content is replaced.
 */
export interface ScrollKeeper {
  /**
   * Reads where the page is, before its content changes, once until restored: a
   * content replaced twice may be empty in between.
   */
  read(): void;
  /**
   * Scrolls it back there, as far as its content goes, doing nothing when
   * nothing was read.
   */
  restore(): void;
}
