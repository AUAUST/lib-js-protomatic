import type { Composing, EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

/**
 * The entry being written, where it stands in its comment.
 */
export interface Composition {
  /**
   * The one taken last, as it was then, `null` before any.
   */
  comment(): PageComment | null;
  /**
   * The version last answered, `null` when nothing was said.
   */
  answered(): string | null;
  /**
   * Takes a comment, its author going on with the same entry when `composing`
   * is missing.
   */
  fill(comment: PageComment, composing?: Composing | null): void;
  /**
   * Has the entry there written next, the one before being kept.
   */
  load(at: EntryPlace): void;
  /**
   * Begins a new one.
   */
  clear(): void;
  /**
   * What the comment says with the entry as it is written now.
   */
  read(): Partial<PageComment>;
  /**
   * What to give `fill` to go on after a reload.
   */
  composing(): Composing;
  /**
   * Whether it says something the comment does not, or did not before.
   */
  isReplying(): boolean;
}
