import type { Note, Submission } from "#page/authoring/client";
import type { PanelState } from "#page/authoring/editor";

/**
 * The note being written, held beside the book until it is written in, and in
 * the tab across a reload.
 */
export interface Holding<Kept extends Note> {
  /**
   * What the book does not hold yet, `null` when nothing is.
   */
  started(): Submission<Kept> | null;
  /**
   * Holds a new one, forgetting any other not written in.
   */
  start(submission: Submission<Kept>): void;
  /**
   * Leaves one to the book.
   */
  drop(id: string): void;
  /**
   * Forgets what was started, unless it is the one `opened`.
   */
  leave(opened: string | null): void;
  /**
   * The newest known of one, `null` when nothing is.
   */
  submission(id: string): Submission<Kept> | null;
  /**
   * Whether its author wrote in it, before a reload included.
   */
  isWritten(id: string): boolean;
  /**
   * How a reload left its panel, `null` when none did.
   */
  panelOf(id: string): PanelState | null;
  /**
   * Has one opened again once a page it opens in loads, as `panel` tells.
   */
  keep(id: string, panel: PanelState | null): void;
  /**
   * Holds nothing, in the tab neither.
   */
  forget(): void;
  /**
   * Holds again what a reload left open in this page, and tells its id, `null`
   * when nothing was.
   */
  restore(): string | null;
}
