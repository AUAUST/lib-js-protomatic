import {
  filter,
  flatMap,
  join,
  map,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";

import type { MeasuredPart, PassingRule } from "#checks/types";

const ring = [
  "outline-color",
  "outline-style",
  "outline-width",
  "outline-offset",
];

export interface PassingChanges {
  /**
   * The styles a state decides that came or went between the two readings.
   */
  unsettled: ReadonlySet<string>;
  /**
   * The rules of such states that were edited, whether they are on or not.
   */
  edited: readonly string[];
}

function isOn(rules: readonly PassingRule[] | undefined): boolean {
  return some(rules, (rule) => rule.isOn) ?? false;
}

function write(rules: readonly PassingRule[] | undefined): string {
  const own = filter(rules, (rule) => rule.isOwn) ?? [];

  return (
    join(
      map(own, ({ declarations }) => declarations),
      " ",
    ) || "none"
  );
}

export function comparePassing(
  before: MeasuredPart,
  after: MeasuredPart,
): PassingChanges {
  const were = groupByToMap(before.passing, ({ selector }) => selector);

  const are = groupByToMap(after.passing, ({ selector }) => selector);

  const selectors = toDeduplicated([...were.keys(), ...are.keys()]);

  const toggled = filter(selectors, (selector) => {
    return (
      were.has(selector) &&
      are.has(selector) &&
      isOn(were.get(selector)) !== isOn(are.get(selector))
    );
  });

  return {
    unsettled: new Set([
      ...(before.isFocused === after.isFocused ? [] : ring),
      ...flatMap(toggled, (selector) => {
        return flatMap(
          [...(were.get(selector) ?? []), ...(are.get(selector) ?? [])],
          ({ names }) => names,
        );
      }),
    ]),
    edited: flatMap(selectors, (selector) => {
      const was = write(were.get(selector));

      const is = write(are.get(selector));

      return was === is ? [] : `under ${selector}: ${was} → ${is}`;
    }),
  };
}
