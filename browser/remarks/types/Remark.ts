import type { LayerState } from "../../../src/remarks/types/LayerState.ts";
import type { Note } from "../../client/index.ts";

export interface Remark extends Note {
  text: string;
  layer: LayerState;
}
