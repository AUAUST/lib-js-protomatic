import { filter, join, map } from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

import type { MatchedRule } from "#notes";
import type { AuthoredRule, FoundRule } from "#project/sources/types";

function compact(conditions: readonly string[]): string {
  return toLowerCase(join(conditions, " ").replaceAll(/\s+/gu, ""));
}

/**
 * Among rules written with one selector, those the page applied: the ones under
 * its conditions, or all of them when a build rewrote these.
 */
export function chooseRules(
  written: readonly AuthoredRule[],
  matched: readonly MatchedRule[],
): readonly FoundRule[] {
  const applied = new Set(
    map(matched, ({ conditions }) => {
      return compact(conditions);
    }),
  );

  const same = filter(written, ({ conditions }) => {
    return applied.has(compact(conditions));
  });

  const chosen = same.length > 0 ? same : written;

  return map(chosen, (rule) => {
    return { ...rule, isCertain: chosen.length <= matched.length };
  });
}
