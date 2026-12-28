import type { Attachment } from "../../attachments/index.ts";
import type { PageComment } from "../../client/index.ts";

export interface EditorOptions {
  attachments: readonly Attachment[];
  /**
   * What a comment is on, shown beside it, `null` when nothing of it shows.
   */
  elementOf: (id: string) => Element | null;
  /**
   * What a comment is on, as its author reads it.
   */
  titleOf: (comment: PageComment) => string;
  onWrite: (id: string, attached: Partial<PageComment>) => void;
  onClose: (id: string) => void;
  onRemove: (id: string) => void;
}

export interface Editor {
  /**
   * The comment being written, if any.
   */
  opened: () => string | null;
  open: (comment: PageComment) => void;
  close: () => void;
  showStatus: (status: string) => void;
}
