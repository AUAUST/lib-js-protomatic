import type { Scale, ScaleSteps } from "#scales/types";

function sizeOf(value: string): { size: number; unit: string } | null {
  const {
    size,
    unit = "",
  } = /^(?<size>-?[\d.]+)(?<unit>[a-z%]*)$/iu.exec(value.trim())?.groups ?? {};

  return size === undefined ? null : { size: Number(size), unit };
}

/**
 * The steps of a scale in order: by size when they share a unit, as an object
 * puts names that are numbers first, otherwise as declared.
 */
export function listSteps({ written, steps }: Scale): ScaleSteps {
  const listed = steps instanceof Map ? [...steps] : Object.entries(steps);

  const sizes = new Map(
    listed.map(([name, value]) => {
      return [name, sizeOf(value)];
    }),
  );

  const units = new Set(
    [...sizes.values()].map((size) => {
      return size?.unit;
    }),
  );

  const isSorted = units.size !== 1 || units.has(undefined);

  return {
    written,
    steps: isSorted
      ? listed
      : listed.toSorted(([one], [other]) => {
          return (sizes.get(one)?.size ?? 0) - (sizes.get(other)?.size ?? 0);
        }),
  };
}
