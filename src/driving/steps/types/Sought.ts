/**
 * What a comment tells to recognise the page of its step by.
 */
export interface Sought {
  /**
   * Whether the comment is on its whole page, telling of no element.
   */
  isWholePage: boolean;
  /**
   * The title of its page, empty when the comment does not tell.
   */
  title: string;
}
