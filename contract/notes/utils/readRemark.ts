import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { isLayerState } from "#notes/utils/isLayerState.ts";
import { readNote } from "#notes/utils/readNote.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type { Remark, SavedNote } from "#notes/types";

export function readRemark(saved: SavedNote): Remark {
  const { text, layer } = fieldsOf(saved);

  return {
    ...readNote(saved, []),
    text: textOf(text),
    layer: isLayerState(layer) ? layer : null,
  };
}
