/**
 * Facts a project adds to its comments, set as `window.protomatic` in development.
 * Each is read when an element is picked, and saved as JSON.
 */
export interface ProjectFacts {
  /**
   * What holds as long as the author stays the same, such as who they play.
   */
  session?(): unknown;

  /**
   * What holds for the page as loaded, such as its template.
   */
  visit?(): unknown;

  /**
   * What may change at any moment, such as the step open or the cart.
   */
  comment?(): unknown;
}
