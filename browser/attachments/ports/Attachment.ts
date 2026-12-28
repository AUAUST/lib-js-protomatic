import type { Note, PageComment } from "../../client/index.ts";

/**
 * One thing the author leaves in a note, on a picked element unless told, saved
 * under keys of its own.
 */
export interface Attachment<Kept extends Note = PageComment> {
  /**
   * What the author fills in; it dispatches a bubbling `input` event
   * on each change.
   */
  element: HTMLElement;
  style: string;
  /**
   * Shows the field of this name alone, every one of its fields when `null`.
   */
  fill: (comment: Kept, field: string | null) => void;
  read: () => Partial<Kept>;
  isBlank: (comment: Kept) => boolean;
  /**
   * What a list says of it, empty when it is blank.
   */
  summarize: (comment: Kept) => string;
}
