import type { EditedFile } from "#checks/types/EditedFile.ts";
import type { EditError } from "#checks/types/EditError.ts";
import type { PageMeasure } from "#checks/types/PageMeasure.ts";

export interface EditCheck {
  /**
   * The comments last reported, `null` when none was since the server started.
   */
  comments: readonly string[] | null;
  errors: readonly EditError[];
  edited: readonly EditedFile[];
  /**
   * What the page showed at the report, `null` when none was open.
   */
  before: PageMeasure | null;
  after: PageMeasure | null;
}
