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
   * Whether it stays in reach under the others, which scroll, as what the
   * author is asked for.
   */
  isKeptInReach?: boolean;
  /**
   * What draws its fields, in CSS for the panel holding them.
   */
  style: string;
  /**
   * Shows the field of this name alone, every one of its fields when `null`, the
   * one `focused` names being drawn even when the note holds nothing for it.
   */
  fill(comment: Kept, field: string | null, focused?: string | null): void;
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
