/**
 * What the field leaves out to give its height to the log.
 */
export interface Fold {
  /**
   * Tells the meaning chosen while the others are folded, and opens them.
   */
  element: HTMLElement;
  /**
   * Starts over, all but the text folded when `isPeeking`.
   */
  reset(isPeeking: boolean): void;
  /**
   * Folds the meanings where the keyboard leaves the last line too little room,
   * unless their author opened them, and opens them once the keyboard closes.
   */
  refresh(): void;
}
