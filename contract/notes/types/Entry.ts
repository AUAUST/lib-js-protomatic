import type { Tag } from "#notes/types/Tag.ts";

/**
 * One thing its author says in a note, with one meaning.
 */
export interface Entry {
  /**
   * What they mean by it, from the widest, empty on a remark.
   */
  tag: Tag;
  /**
   * Empty on a reaction they said nothing more of.
   */
  text: string;
  /**
   * When its words or meaning last changed, empty until the change holding
   * it is dated.
   */
  changed: string;
}
