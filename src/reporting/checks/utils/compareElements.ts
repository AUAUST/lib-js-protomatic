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

const longest = 120;

function writeValue(value: string | undefined): string {
  return value && value.length > longest
    ? `${value.slice(0, longest)}…`
    : value || "none";
}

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
  leftOut: readonly string[] = [],
): StyleChanges {
  const { unsettled, edited } = comparePassing(before, after);

  const names = filter(keys({ ...before.styles, ...after.styles }), (name) => {
    return (
      !includes(leftOut, name) &&
      (before.styles[name] ?? "") !== (after.styles[name] ?? "")
    );
  });

  return {
    edited: [
      ...map(
        filter(names, (name) => !unsettled.has(name)),
        (name) => {
          return `${name} ${writeValue(before.styles[name])} → ${writeValue(after.styles[name])}`;
        },
      ),
      ...edited,
    ],
    unsettled: filter(names, (name) => unsettled.has(name)),
  };
}

/**
 * What a part takes from its element, told only when that one is as before.
 */
const drawn = ["size", "place"];

/**
 * The changes of each part that are not those of the element holding it.
 */
function compareParts(
  before: MeasuredElement,
  after: MeasuredElement,
  own: StyleChanges,
  isResized: boolean,
): StyleChanges {
  const were = before.parts.length + before.unread;

  const are = after.parts.length + after.unread;

  if (were !== are) {
    return {
      edited: [`parts ${were} → ${are}`],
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
            isResized || own.edited.length > 0 ? drawn : [],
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

  const isResized = (
    before.box.width !== after.box.width ||
    before.box.height !== after.box.height
  );

  const parts = compareParts(before, after, own, isResized);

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

  const unread = after.unread > 0
    ? `, the last ${after.unread} of its ${after.parts.length + after.unread} parts not compared`
    : "";

  return `${told || "nothing changed"}${unread}${aside}`;
}
