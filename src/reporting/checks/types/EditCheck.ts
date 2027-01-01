import type { PageMeasure } from "#exchange";
import type { EditedFile } from "#reporting/checks/types/EditedFile.ts";
import type { EditError } from "#reporting/checks/types/EditError.ts";
import type { EditStart } from "#reporting/checks/types/EditStart.ts";

export interface EditCheck {
  /**
   * The oldest first, none when no Send was reported since the server started.
   */
  starts: readonly EditStart[];
  /**
   * Those keeping the pages from taking the edits, none then measured.
   */
  failures: readonly EditError[];
  /**
   * The new errors of the pages its author has open.
   */
  thrown: readonly EditError[];
  /**
   * Those edited since the first of the starts.
   */
  edited: readonly EditedFile[];
  /**
   * Whether a page its author has open had not reloaded in time, asked to as
   * well, and was left out.
   */
  isBehind: boolean;
  /**
   * What each of the others shows.
   */
  pages: readonly PageMeasure[];
}
