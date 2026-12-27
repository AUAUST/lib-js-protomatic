import type { MatchedRule } from "../../../src/sources/types/MatchedRule.ts";
import { rulesAround } from "./rulesAround.ts";

function readProperties(
  declarations: string,
  style: CSSStyleDeclaration,
): Record<string, string> {
  const names = [...declarations.matchAll(/var\(\s*(?<name>--[^\s,)]+)/gu)];

  return Object.fromEntries(
    names.map(({ groups: { name = "" } = {} }) => {
      return [name, style.getPropertyValue(name).trim()];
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
      style.length > 0 &&
      element.matches(selector) &&
      !document.head.matches(selector)
    ) {
      const declarations = style.cssText;

      matched.push({
        file,
        selector,
        conditions,
        declarations,
        properties: readProperties(declarations, computed),
      });
    }
  }

  return matched;
}
