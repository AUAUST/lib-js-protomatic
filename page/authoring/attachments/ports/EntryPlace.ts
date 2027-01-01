/**
 * Where an entry stands in a comment.
 */
export interface EntryPlace {
  /**
   * What the comment itself says, or what was said back.
   */
  list: "entries" | "replies";
  /**
   * In the order written, not that of dates.
   */
  index: number;
}
