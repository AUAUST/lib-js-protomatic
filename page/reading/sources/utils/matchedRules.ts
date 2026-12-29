import { map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { rulesAround } from "#page/reading/sources/utils/rulesAround.ts";
import type { MatchedRule } from "#notes";

function readProperties(
  declarations: string,
  style: CSSStyleDeclaration,
): Record<string, string> {
  const names = [...declarations.matchAll(/var\(\s*(?<name>--[^\s,)]+)/gu)];

  return fromEntries(
    map(names, ({ groups: { name = "" } = {} }) => {
      return [name, trim(style.getPropertyValue(name))];
    }),
  );
}

/**
 * The rules applying to an element, without resets and those every
 * element matches.
 */
export function matchedRules(element: Element): readonly MatchedRule[] {
  const matched: MatchedRule[] = [];

  const computed = getComputedStyle(element);

  for (const rule of rulesAround(element)) {
    const { file, selector, conditions, style } = rule;

    if (
      style.length === 0 ||
      !element.matches(selector) ||
      document.head.matches(selector)
    ) {
      continue;
    }

    const declarations = style.cssText;

    matched.push({
      file,
      selector,
      conditions,
      declarations,
      properties: readProperties(declarations, computed),
    });
  }

  return matched;
}
