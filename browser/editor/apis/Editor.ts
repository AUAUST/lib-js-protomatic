import type { CommentTexts, PageComment } from "../../client/index.ts";

export interface EditorEvents {
  onWrite: (id: string, texts: CommentTexts) => void;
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
