/**
 * What removes a note, asked once more before it does.
 */
export interface Removal {
  /**
   * The buttons, for the row of the title.
   */
  buttons: readonly HTMLElement[];
  /**
   * What is asked, in place of the title, and what goes too, under it.
   */
  question: readonly HTMLElement[];
  /**
   * Asks nothing any more, and tells whether it did.
   */
  cancel(): boolean;
}
