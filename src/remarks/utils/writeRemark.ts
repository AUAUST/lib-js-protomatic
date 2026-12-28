import { isString } from "@auaust/toolkit";
import { find } from "@auaust/toolkit/array";

import { isLayerState } from "#remarks/utils/isLayerState.ts";
import { writeLayer } from "#remarks/utils/writeLayer.ts";
import { writeMoment } from "#reports";
import type { CommentFile, SavedComment } from "#comments";

export function writeRemark(
  remark: SavedComment,
  { visits }: CommentFile,
): readonly string[] {
  const { text, draft, layer } = {
    text: "",
    draft: false,
    layer: null,
    ...remark,
  };

  const { address } = {
    address: "not told",
    ...find(visits, ({ id }) => id === remark.visit),
  };

  return [
    "",
    `## ${remark.id}${draft ? ", its author may still be writing it" : ""}`,
    "",
    isString(text) ? text : "",
    "",
    `Page: ${address}, ${writeMoment({ ...remark })}`,
    ...(isLayerState(layer) ? writeLayer(layer) : ["Layer: not told"]),
  ];
}
