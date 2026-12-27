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
  return rules?.some((rule) => rule.isOn) ?? false;
}

function write(rules: readonly PassingRule[] | undefined): string {
  const own = rules?.filter((rule) => rule.isOwn) ?? [];

  return own.map(({ declarations }) => declarations).join(" ") || "none";
}

export function comparePassing(
  before: MeasuredPart,
  after: MeasuredPart,
): PassingChanges {
  const were = Map.groupBy(before.passing, ({ selector }) => selector);

  const are = Map.groupBy(after.passing, ({ selector }) => selector);

  const selectors = [...new Set([...were.keys(), ...are.keys()])];

  const toggled = selectors.filter((selector) => {
    return (
      were.has(selector) &&
      are.has(selector) &&
      isOn(were.get(selector)) !== isOn(are.get(selector))
    );
  });

  return {
    unsettled: new Set([
      ...(before.isFocused === after.isFocused ? [] : ring),
      ...toggled.flatMap((selector) => {
        return [
          ...(were.get(selector) ?? []),
          ...(are.get(selector) ?? []),
        ].flatMap(({ names }) => names);
      }),
    ]),
    edited: selectors.flatMap((selector) => {
      const was = write(were.get(selector));

      const is = write(are.get(selector));

      return was === is ? [] : `under ${selector}: ${was} → ${is}`;
    }),
  };
}
