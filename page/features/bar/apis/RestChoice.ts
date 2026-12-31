/**
 * Whether the author has the handle hide at rest, on all pages of the site
 * in this browser.
 */
export interface RestChoice {
  /**
   * Never where touch is the only pointer, no key calling the bar there.
   */
  isOffered(): boolean;
  /**
   * Whether it hides now, which it does only where it is offered.
   */
  isHidden(): boolean;
  /**
   * Holds across pages, windows and reloads.
   */
  hide(isHidden: boolean): void;
}
