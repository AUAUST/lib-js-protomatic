import {
  filter,
  flatMap,
  includes,
  join,
  map,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { compareBox } from "#reporting/checks/utils/compareBox.ts";
import { comparePassing } from "#reporting/checks/utils/comparePassing.ts";
import { compareText } from "#reporting/checks/utils/compareText.ts";
import type { MeasuredElement, MeasuredPart } from "#exchange";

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
 * What changed of an element, `listed` changes at most. What came with focus or
 * hover is named apart, as an edit may be under it.
 */
export function compareElements(
  before: MeasuredElement,
  after: MeasuredElement,
  listed: number,
): string {
  const own = compareStyles(before, after);

  const parts = compareParts(before, after, own);

  const changes = [
    ...compareText(before.text, after.text),
    ...compareBox(before.box, after.box),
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
