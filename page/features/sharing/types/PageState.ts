export interface PageState {
  /**
   * What its author knows it by.
   */
  name: string;
  /**
   * The ids of the comments a Send waits for, which only this page has.
   */
  held: readonly string[];
  /**
   * How many times it changed what the server has.
   */
  changes: number;
}
