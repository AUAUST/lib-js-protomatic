import type { Composing } from "#page/authoring/attachments";
import type { Note, Submission } from "#page/authoring/client";

/**
 * What writes one kind of note, in the panel it shares with others.
 */
export interface Writer<Kept extends Note> {
  /**
   * The id of the note being written, `null` when none is.
   */
  opened(): string | null;
  /**
   * What was started and is not written in yet, `null` when nothing is.
   */
  started(): Submission<Kept> | null;
  /**
   * What is written under `id` with its context, `null` when nothing is.
   */
  submission(id: string): Submission<Kept> | null;
  /**
   * Holds a new one, closing the one open, kept once its author writes in it.
   */
  start(submission: Submission<Kept>): void;
  /**
   * Forgets what was started, unless it is written in or open.
   */
  drop(): void;
  /**
   * Opens one, on what its author goes on writing when it is told.
   */
  open(id: string, composing?: Composing): void;
  /**
   * Changes one, started or kept, whether it is open or not.
   */
  write(id: string, change: Partial<Kept>): void;
  /**
   * Keeps what was written.
   */
  close(): void;
  /**
   * Closes one as another window opens it, which goes on with its words.
   */
  release(id: string): void;
  /**
   * Replaces what is known of one, started or kept.
   */
  complete(submission: Submission<Kept>): void;
  /**
   * Tells the author whether what they write is saved.
   */
  refresh(): void;
  /**
   * Has one open once a page it opens in loads.
   */
  openLater(id: string): void;
  /**
   * Holds again what a reload left open in this page, to be opened as it was,
   * and tells its id, `null` when nothing is or one is open.
   */
  restore(): string | null;
}
