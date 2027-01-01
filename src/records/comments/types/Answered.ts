/**
 * What came of answering comments.
 */
export interface Answered {
  /**
   * The ids not held, none being answered when there is any.
   */
  unknown: readonly string[];
  /**
   * Those answered that their author changed since an agent was told them,
   * which stay open.
   */
  reopened: readonly string[];
}
