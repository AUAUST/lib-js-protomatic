import { filter, flatMap, toDeduplicated } from "@auaust/toolkit/array";
import { escapeRegExp, raw, startsWith } from "@auaust/toolkit/string";

import type { PageRule } from "#page/reading/sources";

function isCustom(name: string): boolean {
  return startsWith(name, "--");
}

/**
 * The styles of a rule reading a custom property. One set through a shorthand
 * has no value of its own until computed, so it counts.
 */
function readersOf(name: string, { style }: PageRule): readonly string[] {
  const reading = new RegExp(raw`var\(\s*${escapeRegExp(name)}\s*[,)]`, "u");

  return reading.test(style.cssText)
    ? filter([...style], (reader) => {
        const value = style.getPropertyValue(reader);

        return value === "" || reading.test(value);
      })
    : [];
}

/**
 * Adds the styles reading custom properties among `names`, one through another.
 */
export function followNames(
  names: readonly string[],
  rules: readonly PageRule[],
): readonly string[] {
  const followed = new Set(names);

  let left = filter(names, isCustom);

  while (left.length > 0) {
    const readers = flatMap(left, (name) => {
      return flatMap(rules, (rule) => readersOf(name, rule));
    });

    left = filter(toDeduplicated(readers), (name) => {
      return isCustom(name) && !followed.has(name);
    });

    for (const reader of readers) {
      followed.add(reader);
    }
  }

  return [...followed];
}
