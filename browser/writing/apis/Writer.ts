import type { Attachment } from "../../attachments/index.ts";
import type { PageComment, Submission } from "../../client/index.ts";
import type { CommentBook } from "../../comments/index.ts";

export interface WriterOptions {
  book: CommentBook;
  /**
   * What the one open is kept under in the tab, to open again after a reload.
   */
  key: string;
  attachments: readonly Attachment[];
  titleOf: (comment: PageComment) => string;
  /**
   * What the panel opens beside, `null` when it is about no element showing.
   */
  elementOf: (id: string) => Element | null;
  /**
   * Its author changed it, before it is kept.
   */
  onWrite?: (id: string) => void;
}

export interface Writer {
  opened: () => string | null;
  /**
   * What was started and is not written in yet, `null` when nothing is.
   */
  started: () => Submission | null;
  submission: (id: string) => Submission | null;
  /**
   * Opens a new one, kept once its author writes in it.
   */
  start: (submission: Submission) => void;
  open: (id: string) => void;
  close: () => void;
  /**
   * Replaces what is known of one, started or kept.
   */
  complete: (submission: Submission) => void;
  /**
   * Tells the author whether what they write is saved.
   */
  refresh: () => void;
  /**
   * Has one open once the page it is on loads.
   */
  openLater: (id: string) => void;
  /**
   * The one to open again in this page, `null` when none is or one is open.
   */
  toReopen: () => string | null;
}
