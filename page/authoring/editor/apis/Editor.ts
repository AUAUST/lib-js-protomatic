import type { Composing } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";
import type { PanelState } from "#page/authoring/editor/types";

/**
 * The panel one note at a time is filled in.
 */
export interface Editor<Kept extends Note> {
  /**
   * The comment being written, if any.
   */
  opened(): string | null;
  /**
   * Opens a comment, on what its author goes on writing when it is told, or
   * as they had left it.
   */
  open(comment: Kept, left?: Composing | PanelState | null): void;
  /**
   * How its author left it so far.
   */
  read(): PanelState;
  /**
   * Shows what the open comment holds now, its author staying where they were.
   */
  amend(comment: Kept): void;
  /**
   * Keeps what was written.
   */
  close(): void;
  /**
   * Closes the panel as another window opens its comment, finishing nothing.
   */
  leave(): void;
  /**
   * Tells what was said so far above the fields, in the words given, the last in
   * view with what is being written, nothing when there is none.
   */
  showExchange(said: readonly string[]): void;
  /**
   * Tells how saving stands, in the words given.
   */
  showStatus(status: string): void;
}
