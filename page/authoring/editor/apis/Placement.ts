import type { PanelPlace } from "#page/authoring/editor/types";

/**
 * Where the editor stands: beside what a comment is on, which it outlines.
 */
export interface Placement {
  /**
   * Puts it beside what a comment is on, and has it follow it from then on, where
   * it stood when that is given.
   */
  follow(id: string, stood: PanelPlace | null): void;
  /**
   * Where it stands, to put it there again.
   */
  read(): PanelPlace;
  /**
   * Leaves it where it is, nothing outlined.
   */
  leave(): void;
}
