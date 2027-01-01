import type { Tag } from "#notes";
import type { EntryPlace } from "#page/authoring/attachments/ports/EntryPlace.ts";

/**
 * What its author writes in a comment now.
 */
export interface Composing {
  /**
   * What they mean by it, chosen before a word is written too.
   */
  tag: Tag;
  /**
   * The entry being changed, `null` while nothing of it is kept.
   */
  at: EntryPlace | null;
  /**
   * Whether it changes what the comment itself says rather than adding to what
   * was answered, told by its date when missing.
   */
  isOwn?: boolean;
  /**
   * Whether its words were written before it was opened, a phone then leaving
   * its keyboard closed.
   */
  isWritten?: boolean;
}
