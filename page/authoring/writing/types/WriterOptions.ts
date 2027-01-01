import type { SavedNote } from "#notes";
import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";

export interface WriterOptions<Kept extends Note> {
  book: CommentBook<Kept>;
  /**
   * What the one open is kept under in the tab, to open again after a reload.
   */
  key: string;
  /**
   * Reads one as this version writes it, whichever version left it.
   */
  read(saved: SavedNote): Kept;
  attachments: readonly Attachment<Kept>[];
  titleOf(comment: Kept): string;
  labelOf(comment: Kept): string;
  /**
   * What its author reads when the server answers without saving.
   */
  refusal: string;
  /**
   * Whether this page is one to open it in.
   */
  isHere(comment: Kept): boolean;
  /**
   * What the panel opens beside, `null` when it is about no element showing.
   */
  elementOf(id: string): Element | null;
  /**
   * Its author changed it, before it is kept.
   */
  onWrite?(id: string): void;
}
