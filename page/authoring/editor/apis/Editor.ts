import type { Note } from "#page/authoring/client";

/**
 * The panel one note at a time is filled in.
 */
export interface Editor<Kept extends Note> {
  /**
   * The comment being written, if any.
   */
  opened(): string | null;
  /**
   * Opens a comment, on one of its fields alone when it is named.
   */
  open(comment: Kept, field?: string | null): void;
  /**
   * Keeps what was written.
   */
  close(): void;
  /**
   * Tells what was answered above the fields, in the words given, nothing
   * when they are empty.
   */
  showAnswer(answer: string): void;
  /**
   * Tells how saving stands, in the words given.
   */
  showStatus(status: string): void;
}
