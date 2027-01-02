import type { LayerState } from "#notes";
import type { Keeping } from "#page/authoring/keeping";
import type { Writing } from "#page/authoring/writing";
import type { Bar } from "#page/features/bar";

export interface RemarksOptions {
  bar: Bar;
  writing: Writing;
  /**
   * Where the server takes them.
   */
  address: string;
  keeping: Keeping;
  /**
   * What the layer shows, its build aside.
   */
  readLayer(): Omit<LayerState, "build">;
  /**
   * Leaves the screen and the keys to the remark opening.
   */
  makeRoom(): void;
}
