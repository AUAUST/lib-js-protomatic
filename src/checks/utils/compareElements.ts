import type { MeasuredElement, MeasuredPart } from "#checks/types";

const listed = 12;

function writeStyles(
  before: MeasuredPart["styles"],
  after: MeasuredPart["styles"],
): readonly string[] {
  return Object.keys({ ...before, ...after })
    .filter((name) => before[name] !== after[name])
    .map((name) => {
      return `${name} ${before[name] ?? "none"} → ${after[name] ?? "none"}`;
    });
}

function writeBox(
  { box: before }: MeasuredElement,
  { box: after }: MeasuredElement,
): readonly string[] {
  const x = Math.round(after.x - before.x);

  const y = Math.round(after.y - before.y);

  const isResized = (
    before.width !== after.width || before.height !== after.height
  );

  return [
    ...(isResized
      ? [
          `size ${before.width}×${before.height} → ${after.width}×${after.height}`,
        ]
      : []),
    ...(x !== 0 || y !== 0 ? [`moved ${x},${y}`] : []),
  ];
}

function writeParts(
  before: MeasuredElement,
  after: MeasuredElement,
  told: ReadonlySet<string>,
): readonly string[] {
  if (before.parts.length !== after.parts.length) {
    return [`parts ${before.parts.length} → ${after.parts.length}`];
  }

  return after.parts.flatMap(({ label, styles }, index) => {
    const changes = writeStyles(
      { ...before.styles, ...before.parts[index]?.styles },
      { ...after.styles, ...styles },
    ).filter((change) => !told.has(change));

    return changes.length > 0 ? `in ${label}: ${changes.join(", ")}` : [];
  });
}

/**
 * What changed of an element, nothing when all is as before.
 */
export function compareElements(
  before: MeasuredElement,
  after: MeasuredElement,
): readonly string[] {
  const styles = writeStyles(before.styles, after.styles);

  const changes = [
    ...(before.text === after.text
      ? []
      : [`text “${before.text}” → “${after.text}”`]),
    ...writeBox(before, after),
    ...styles,
    ...writeParts(before, after, new Set(styles)),
  ];

  return changes.length > listed
    ? [...changes.slice(0, listed), `${changes.length - listed} more`]
    : changes;
}
