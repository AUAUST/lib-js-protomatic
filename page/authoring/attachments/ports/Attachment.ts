import type { Composing } from "#page/authoring/attachments/ports/Composing.ts";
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
   * Whether it tells what was said so far, which the panel then leaves to it.
   */
  isTelling?: boolean;
  /**
   * Shows what the note holds, `composing` as it opens telling what its author
   * writes in it, `null` when that is new, missing when they go on.
   */
  fill(comment: Kept, composing?: Composing | null): void;
  /**
   * What its author writes now, missing where nothing tells it from the note.
   */
  composing?(): Composing;
  /**
   * What the button ending the panel does now, missing where another tells it.
   */
  submitName?(): string;
  /**
   * A button beside the one ending the panel, which it shows when it has a use.
   */
  aside?: HTMLElement;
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
