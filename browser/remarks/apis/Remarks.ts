import type { LayerState } from "../../../src/remarks/types/LayerState.ts";
import type { Bar } from "../../bar/index.ts";
import type { Writing } from "../../writing/index.ts";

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
  readLayer: () => Omit<LayerState, "build">;
  /**
   * Leaves the screen and the keys to the remark opening.
   */
  makeRoom: () => void;
}

export interface Remarks {
  /**
   * Shows the remarks as the server and the page have them now.
   */
  refresh: () => void;
}
