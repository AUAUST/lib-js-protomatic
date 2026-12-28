import type { Tag } from "#notes";

export interface TagCount {
  tag: Tag;
  /**
   * How many comments hold it.
   */
  count: number;
}
