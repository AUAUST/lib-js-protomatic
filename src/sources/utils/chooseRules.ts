import type { AuthoredRule, FoundRule, MatchedRule } from "#sources/types";

function compact(conditions: readonly string[]): string {
  return conditions.join(" ").replaceAll(/\s+/gu, "").toLowerCase();
}

/**
 * Among rules written with one selector, those the page applied: the ones under
 * its conditions, or all of them when a build rewrote these.
 */
export function chooseRules(
  written: readonly AuthoredRule[],
  matched: readonly MatchedRule[],
): readonly FoundRule[] {
  const applied = new Set(matched.map(({ conditions }) => compact(conditions)));

  const same = written.filter(({ conditions }) => {
    return applied.has(compact(conditions));
  });

  const chosen = same.length > 0 ? same : written;

  return chosen.map((rule) => {
    return { ...rule, isCertain: chosen.length <= matched.length };
  });
}
