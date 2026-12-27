import { comparePassing } from "#checks/utils/comparePassing.ts";
import type { MeasuredElement, MeasuredPart } from "#checks/types";

const listed = 12;

interface StyleChanges {
  edited: readonly string[];
  /**
   * The names of those a passing state may explain.
   */
  unsettled: readonly string[];
}

function compareStyles(
  before: MeasuredPart,
  after: MeasuredPart,
): StyleChanges {
  const { unsettled, edited } = comparePassing(before, after);

  const names = Object.keys({ ...before.styles, ...after.styles }).filter(
    (name) => (before.styles[name] ?? "") !== (after.styles[name] ?? ""),
  );

  return {
    edited: [
      ...names
        .filter((name) => !unsettled.has(name))
        .map((name) => {
          return `${name} ${before.styles[name] || "none"} → ${after.styles[name] || "none"}`;
        }),
      ...edited,
    ],
    unsettled: names.filter((name) => unsettled.has(name)),
  };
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

/**
 * The changes of each part that are not those of the element holding it.
 */
function compareParts(
  before: MeasuredElement,
  after: MeasuredElement,
  own: StyleChanges,
): StyleChanges {
  if (before.parts.length !== after.parts.length) {
    return {
      edited: [`parts ${before.parts.length} → ${after.parts.length}`],
      unsettled: [],
    };
  }

  const compared = after.parts.flatMap((part, index) => {
    const was = before.parts[index];

    return was
      ? {
          label: part.label,
          ...compareStyles(
            {
              ...was,
              styles: { ...before.styles, ...was.styles },
            },
            {
              ...part,
              styles: { ...after.styles, ...part.styles },
            },
          ),
        }
      : [];
  });

  return {
    edited: compared.flatMap(({ label, edited }) => {
      const changes = edited.filter((change) => !own.edited.includes(change));

      return changes.length > 0 ? `in ${label}: ${changes.join(", ")}` : [];
    }),
    unsettled: compared.flatMap(({ unsettled }) => unsettled),
  };
}

/**
 * What changed of an element, nothing when all is as before. What came with
 * focus, hover or the like is named apart, as an edit may be under it.
 */
export function compareElements(
  before: MeasuredElement,
  after: MeasuredElement,
): string {
  const own = compareStyles(before, after);

  const parts = compareParts(before, after, own);

  const changes = [
    ...(before.text === after.text
      ? []
      : [`text “${before.text}” → “${after.text}”`]),
    ...writeBox(before, after),
    ...own.edited,
    ...parts.edited,
  ];

  const more = changes.length - listed;

  const told = [
    ...changes.slice(0, listed),
    ...(more > 0 ? [`${more} more`] : []),
  ].join("; ");

  const unsettled = [...new Set([...own.unsettled, ...parts.unsettled])];

  const aside = unsettled.length > 0
    ? ` (not counted, focus or hover having changed: ${unsettled.slice(0, listed).join(", ")})`
    : "";

  return `${told || "nothing changed"}${aside}`;
}
