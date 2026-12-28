import type { Attachment } from "../../attachments/index.ts";
import type { Note } from "../../client/index.ts";

export interface EditorOptions<Kept extends Note> {
  attachments: readonly Attachment<Kept>[];
  /**
   * What a comment is on, shown beside it, `null` when nothing of it shows.
   */
  elementOf: (id: string) => Element | null;
  /**
   * What a comment is on, as its author reads it.
   */
  titleOf: (comment: Kept) => string;
  /**
   * What names the panel for who does not see it.
   */
  labelOf: (comment: Kept) => string;
  onWrite: (id: string, attached: Partial<Kept>) => void;
  onClose: (id: string) => void;
  onRemove: (id: string) => void;
}

export interface Editor<Kept extends Note> {
  /**
   * The comment being written, if any.
   */
  opened: () => string | null;
  /**
   * Opens a comment, on one of its fields alone when it is named.
   */
  open: (comment: Kept, field?: string | null) => void;
  close: () => void;
  showStatus: (status: string) => void;
}
