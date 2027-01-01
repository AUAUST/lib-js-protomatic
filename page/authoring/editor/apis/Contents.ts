import type { Composing } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";

/**
 * What the attachments of a panel show together.
 */
export interface Contents<Kept extends Note> {
  /**
   * Shows what a note holds, `composing` being given as it opens.
   */
  fill(comment: Kept, composing?: Composing | null): void;
  /**
   * What its author writes now, `null` when the note tells it.
   */
  composing(): Composing | null;
  /**
   * Has the button ending the panel tell what it does now.
   */
  nameSubmit(): void;
}
