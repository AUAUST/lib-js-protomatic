import type { Note, Submission } from "#page/authoring/client";
import type { PanelState } from "#page/authoring/editor";

/**
 * What a tab keeps of the note open, to open it again after a reload.
 */
export interface LeftOpen<Kept extends Note> {
  submission: Submission<Kept>;
  /**
   * Whether it was kept in the book, rather than only started.
   */
  isWritten: boolean;
  /**
   * `null` when it was not open yet.
   */
  panel: PanelState | null;
}
