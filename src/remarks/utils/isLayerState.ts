import { isBoolean, isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

import type { LayerState } from "#remarks/types";

export function isLayerState(value: unknown): value is LayerState {
  return (
    isPlainObject(value) &&
    isPlainObject(value.build) &&
    isString(value.build.version) &&
    (value.build.code === null || isPlainObject(value.build.code)) &&
    every([value.selected, value.commented], (name) => {
      return name === null || isString(name);
    }) &&
    every(
      [value.isPicking, value.isListOpen, value.isServerUnreachable],
      isBoolean,
    )
  );
}
