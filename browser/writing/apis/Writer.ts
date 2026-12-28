import type { Attachment } from "../../attachments/index.ts";
import type { Note, Submission } from "../../client/index.ts";
import type { CommentBook } from "../../comments/index.ts";

export interface WriterOptions<Kept extends Note> {
  book: CommentBook<Kept>;
  /**
   * What the one open is kept under in the tab, to open again after a reload.
   */
  key: string;
  attachments: readonly Attachment<Kept>[];
  titleOf: (comment: Kept) => string;
  labelOf: (comment: Kept) => string;
  /**
   * What its author reads when the server answers without saving.
   */
  refusal: string;
  /**
   * Whether this page is one to open it in.
   */
  isHere: (comment: Kept) => boolean;
  /**
   * What the panel opens beside, `null` when it is about no element showing.
   */
  elementOf: (id: string) => Element | null;
  /**
   * Its author changed it, before it is kept.
   */
  onWrite?: (id: string) => void;
}

export interface Writer<Kept extends Note> {
  opened: () => string | null;
  /**
   * What was started and is not written in yet, `null` when nothing is.
   */
  started: () => Submission<Kept> | null;
  submission: (id: string) => Submission<Kept> | null;
  /**
   * Holds a new one, closing the one open, kept once its author writes in it.
   */
  start: (submission: Submission<Kept>) => void;
  /**
   * Forgets what was started, unless it is written in or open.
   */
  drop: () => void;
  /**
   * Opens one, on one of its fields alone when it is named.
   */
  open: (id: string, field?: string) => void;
  /**
   * Changes one, started or kept, whether it is open or not.
   */
  write: (id: string, change: Partial<Kept>) => void;
  close: () => void;
  /**
   * Replaces what is known of one, started or kept.
   */
  complete: (submission: Submission<Kept>) => void;
  /**
   * Tells the author whether what they write is saved.
   */
  refresh: () => void;
  /**
   * Has one open once a page it opens in loads.
   */
  openLater: (id: string) => void;
  /**
   * The one to open again in this page, `null` when none is or one is open.
   */
  toReopen: () => string | null;
}
