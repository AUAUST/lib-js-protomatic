import type { EditedFile } from "#checks/types/EditedFile.ts";
import type { EditError } from "#checks/types/EditError.ts";
import type { PageMeasure } from "#checks/types/PageMeasure.ts";

export interface EditCheck {
  /**
   * Whether a Send was reported since the server started.
   */
  isFollowed: boolean;
  /**
   * Those keeping the pages from taking the edits, none then measured.
   */
  failures: readonly EditError[];
  /**
   * The new errors of the page its author has open.
   */
  thrown: readonly EditError[];
  edited: readonly EditedFile[];
  /**
   * Whether a page its author has open had not reloaded in time, and was left out.
   */
  isBehind: boolean;
  /**
   * What the page showed at the report, `null` when none was open.
   */
  before: PageMeasure | null;
  after: PageMeasure | null;
}
