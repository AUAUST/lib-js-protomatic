import {
  filter,
  flatMap,
  includes,
  join,
  map,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { round } from "@auaust/toolkit/math";
import { keys } from "@auaust/toolkit/object";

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

  const names = filter(
    keys({ ...before.styles, ...after.styles }),
    (name) => (before.styles[name] ?? "") !== (after.styles[name] ?? ""),
  );

  return {
    edited: [
      ...map(
        filter(names, (name) => !unsettled.has(name)),
        (name) => {
          return `${name} ${before.styles[name] || "none"} → ${after.styles[name] || "none"}`;
        },
      ),
      ...edited,
    ],
    unsettled: filter(names, (name) => unsettled.has(name)),
  };
}

function writeBox(
  { box: before }: MeasuredElement,
  { box: after }: MeasuredElement,
): readonly string[] {
  const x = round(after.x - before.x);

  const y = round(after.y - before.y);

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

  const compared = flatMap(after.parts, (part, index) => {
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
    edited: flatMap(compared, ({ label, edited }) => {
      const changes = filter(edited, (change) => !includes(own.edited, change));

      return changes.length > 0 ? `in ${label}: ${join(changes, ", ")}` : [];
    }),
    unsettled: flatMap(compared, ({ unsettled }) => unsettled),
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

  const told = join(
    [...changes.slice(0, listed), ...(more > 0 ? [`${more} more`] : [])],
    "; ",
  );

  const unsettled = toDeduplicated([...own.unsettled, ...parts.unsettled]);

  const aside = unsettled.length > 0
    ? ` (not counted, focus or hover having changed: ${join(unsettled.slice(0, listed), ", ")})`
    : "";

  return `${told || "nothing changed"}${aside}`;
}
