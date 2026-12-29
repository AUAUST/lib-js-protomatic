import { filter, flatMap, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import type { StyledElement } from "#notes";
import type { FoundRules } from "#project/sources";

export function writeProperties(
  { rules }: StyledElement,
  found: FoundRules,
): readonly string[] {
  const values = new Map(
    flatMap(rules, ({ properties }) => entries(properties)),
  );

  const written = map(
    flatMap(found.found, ({ declarations }) => {
      return flatMap(declarations, ({ text }) => {
        return [...text.matchAll(/--[\w-]+(?![\w-]|\s*:)/gu)];
      });
    }),
    ([name]) => name,
  );

  const names = new Set([
    ...written,
    ...filter([...values.keys()], (name) => {
      return values.get(name) !== "" && !/^--(?:un|tw)-/u.test(name);
    }),
  ]);

  return map([...names], (name) => {
    return `${name}: ${values.get(name)?.replaceAll(/\s+/gu, " ") || "not set"}`;
  });
}
