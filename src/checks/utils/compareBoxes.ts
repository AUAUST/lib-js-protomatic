import type { PlacedBox } from "#checks/types";

const listed = 4;

function list(labels: readonly string[]): string {
  const shown = labels.slice(0, listed).join(", ");

  return labels.length > listed
    ? `${shown} and ${labels.length - listed} more`
    : shown;
}

/**
 * The boxes whose own holder is not among them.
 */
function outermost(boxes: readonly PlacedBox[]): readonly PlacedBox[] {
  const keys = new Set(boxes.map(({ key }) => key));

  return boxes.filter(({ key }) => {
    return !keys.has(key.slice(0, key.lastIndexOf(">")));
  });
}

function innermost(boxes: readonly PlacedBox[]): readonly PlacedBox[] {
  return boxes.filter(({ key }) => {
    return !boxes.some((other) => other.key.startsWith(`${key}>`));
  });
}

function writeMoves(
  before: ReadonlyMap<string, PlacedBox>,
  after: readonly PlacedBox[],
): readonly string[] {
  const moved = after.flatMap((box) => {
    const was = before.get(box.key);

    const x = Math.round(box.x - (was?.x ?? box.x));

    const y = Math.round(box.y - (was?.y ?? box.y));

    return box.comment === null && (x !== 0 || y !== 0)
      ? { label: box.label, by: `${x},${y}` }
      : [];
  });

  return [...Map.groupBy(moved, ({ by }) => by)].map(([by, boxes]) => {
    return `Also moved ${by}: ${list(boxes.map(({ label }) => label))}`;
  });
}

function writeOverflows(
  before: ReadonlyMap<string, PlacedBox>,
  after: readonly PlacedBox[],
): readonly string[] {
  return (["x", "y"] as const).flatMap((side) => {
    const begun = after.filter(({ key, over }) => {
      const was = before.get(key);

      return was !== undefined && over[side] > 0 && was.over[side] === 0;
    });

    const labels = innermost(begun).map(({ label, over }) => {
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
  const were = new Map(before.map((box) => [box.key, box]));

  const are = new Set(after.map(({ key }) => key));

  const gone = outermost(before.filter(({ key }) => !are.has(key)));

  const added = outermost(after.filter(({ key }) => !were.has(key)));

  return [
    ...writeMoves(were, after),
    ...writeOverflows(were, after),
    ...(gone.length > 0
      ? [`Gone: ${list(gone.map(({ label }) => label))}`]
      : []),
    ...(added.length > 0
      ? [`New: ${list(added.map(({ label }) => label))}`]
      : []),
  ];
}
