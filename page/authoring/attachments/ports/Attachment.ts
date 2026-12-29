import type { Note, PageComment } from "#page/authoring/client";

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
  /**
   * What draws its fields, in CSS for the panel holding them.
   */
  style: string;
  /**
   * Shows the field of this name alone, every one of its fields when `null`.
   */
  fill(comment: Kept, field: string | null): void;
  /**
   * What its fields hold now, under the keys it owns in a note.
   */
  read(): Partial<Kept>;
  /**
   * Whether the note holds nothing of this attachment.
   */
  isBlank(comment: Kept): boolean;
  /**
   * What a list says of it, empty when it is blank.
   */
  summarize(comment: Kept): string;
}
