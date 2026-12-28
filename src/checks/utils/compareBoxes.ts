import { filter, flatMap, join, map, some } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { round } from "@auaust/toolkit/math";
import { startsWith } from "@auaust/toolkit/string";

import type { PlacedBox } from "#checks/types";

const listed = 4;

function list(labels: readonly string[]): string {
  const shown = join(labels.slice(0, listed), ", ");

  return labels.length > listed
    ? `${shown} and ${labels.length - listed} more`
    : shown;
}

/**
 * The boxes whose own holder is not among them.
 */
function outermost(boxes: readonly PlacedBox[]): readonly PlacedBox[] {
  const keys = new Set(map(boxes, ({ key }) => key));

  return filter(boxes, ({ key }) => {
    return !keys.has(key.slice(0, key.lastIndexOf(">")));
  });
}

function innermost(boxes: readonly PlacedBox[]): readonly PlacedBox[] {
  return filter(boxes, ({ key }) => {
    return !some(boxes, (other) => startsWith(other.key, `${key}>`));
  });
}

function writeMoves(
  before: ReadonlyMap<string, PlacedBox>,
  after: readonly PlacedBox[],
): readonly string[] {
  const moved = flatMap(after, (box) => {
    const was = before.get(box.key);

    const x = round(box.x - (was?.x ?? box.x));

    const y = round(box.y - (was?.y ?? box.y));

    return box.comment === null && (x !== 0 || y !== 0)
      ? { label: box.label, by: `${x},${y}` }
      : [];
  });

  return map([...groupByToMap(moved, ({ by }) => by)], ([by, boxes]) => {
    return `Also moved ${by}: ${list(map(boxes, ({ label }) => label))}`;
  });
}

function writeOverflows(
  before: ReadonlyMap<string, PlacedBox>,
  after: readonly PlacedBox[],
): readonly string[] {
  return flatMap(["x", "y"] as const, (side) => {
    const begun = filter(after, ({ key, over }) => {
      const was = before.get(key);

      return was !== undefined && over[side] > 0 && was.over[side] === 0;
    });

    const labels = map(innermost(begun), ({ label, over }) => {
      return `${label} by ${over[side]}`;
    });

    return labels.length > 0
      ? `Began to overflow ${side === "x" ? "sideways" : "downwards"}: ${list(labels)}`
      : [];
  });
}

/**
 * What changed around the commented elements, nothing when all is as before.
 */
export function compareBoxes(
  before: readonly PlacedBox[],
  after: readonly PlacedBox[],
): readonly string[] {
  const were = new Map(map(before, (box) => [box.key, box] as const));

  const are = new Set(map(after, ({ key }) => key));

  const gone = outermost(filter(before, ({ key }) => !are.has(key)));

  const added = outermost(filter(after, ({ key }) => !were.has(key)));

  return [
    ...writeMoves(were, after),
    ...writeOverflows(were, after),
    ...(gone.length > 0
      ? [`Gone: ${list(map(gone, ({ label }) => label))}`]
      : []),
    ...(added.length > 0
      ? [`New: ${list(map(added, ({ label }) => label))}`]
      : []),
  ];
}
