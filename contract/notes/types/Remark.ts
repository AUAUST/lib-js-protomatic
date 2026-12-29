import type { LayerState } from "#notes/types/LayerState.ts";
import type { Note } from "#notes/types/Note.ts";

export interface Remark extends Note {
  text: string;
  layer: LayerState | null;
}
