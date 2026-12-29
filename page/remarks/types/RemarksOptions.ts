import type { LayerState } from "#notes";
import type { Bar } from "#page/bar";
import type { Writing } from "#page/writing";

export interface RemarksOptions {
  bar: Bar;
  writing: Writing;
  /**
   * Where the server takes them.
   */
  address: string;
  /**
   * What the layer shows, its build aside.
   */
  readLayer(): Omit<LayerState, "build">;
  /**
   * Leaves the screen and the keys to the remark opening.
   */
  makeRoom(): void;
}
