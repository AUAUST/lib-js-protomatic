import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";

export interface EditorOptions<Kept extends Note> {
  attachments: readonly Attachment<Kept>[];
  /**
   * What a comment is on, shown beside it, `null` when nothing of it shows.
   */
  elementOf(id: string): Element | null;
  /**
   * What a comment is on, as its author reads it.
   */
  titleOf(comment: Kept): string;
  /**
   * What names the panel for who does not see it.
   */
  labelOf(comment: Kept): string;
  /**
   * What else its author loses by deleting it, `""` when nothing.
   */
  lossOf(id: string): string;
  onWrite(id: string, attached: Partial<Kept>): void;
  /**
   * Its author moved the focus, the caret or the panel.
   */
  onStir(): void;
  onClose(id: string): void;
  onRemove(id: string): void;
}
