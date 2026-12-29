import { map, toSorted } from "@auaust/toolkit/array";
import { toNumber } from "@auaust/toolkit/number";
import { entries } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import type { Scale, ScaleSteps } from "#project/scales/types";

function sizeOf(value: string): { size: number; unit: string } | null {
  const {
    size,
    unit = "",
  } = /^(?<size>-?[\d.]+)(?<unit>[a-z%]*)$/iu.exec(trim(value))?.groups ?? {};

  return size === undefined ? null : { size: toNumber(size), unit };
}

/**
 * The steps of a scale in order: by size when they share a unit, as an object
 * puts names that are numbers first, otherwise as declared.
 */
export function listSteps({ written, steps }: Scale): ScaleSteps {
  const listed = steps instanceof Map ? [...steps] : entries(steps);

  const sizes = new Map(
    map(listed, ([name, value]) => {
      return [name, sizeOf(value)] as const;
    }),
  );

  const units = new Set(
    map([...sizes.values()], (size) => {
      return size?.unit;
    }),
  );

  const isSorted = units.size !== 1 || units.has(undefined);

  return {
    written,
    steps: isSorted
      ? listed
      : toSorted(listed, ([one], [other]) => {
          return (sizes.get(one)?.size ?? 0) - (sizes.get(other)?.size ?? 0);
        }),
  };
}
