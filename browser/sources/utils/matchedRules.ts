import type { MatchedRule } from "../../../src/sources/types/MatchedRule.ts";
import { nestSelector } from "../../../src/sources/utils/nestSelector.ts";
import { rulesIn, sheetsOf } from "./rulesIn.ts";

interface Surroundings {
  file: string | null;
  selector: string | null;
  conditions: readonly string[];
}

interface PageRule extends Surroundings {
  selector: string;
  style: CSSStyleDeclaration;
}

const resets = /(?:^|[^a-z])(?:reset|preflight|normalize)(?:[^a-z]|$)/iu;

function fileOf(sheet: CSSStyleSheet): string | null {
  const owner = sheet.ownerNode;

  const id = owner instanceof Element && owner.getAttribute("data-vite-dev-id");

  return (
    id ||
    sheet.href ||
    (owner ? `${location.origin}${location.pathname}` : null)
  );
}

/**
 * None in a browser older than nesting.
 */
function nestedIn(rule: CSSStyleRule): Iterable<CSSRule> {
  return "cssRules" in rule ? rule.cssRules : [];
}

function areNestedDeclarations(rule: CSSRule): rule is CSSNestedDeclarations {
  return (
    "CSSNestedDeclarations" in window && rule instanceof CSSNestedDeclarations
  );
}

function* rulesOfSheet(
  sheet: CSSStyleSheet,
  around: Surroundings,
): Generator<PageRule> {
  if (!resets.test(around.file?.split("/").at(-1) ?? "")) {
    yield* applyingRules(rulesIn(sheet) ?? [], around);
  }
}

function* applyingRules(
  rules: Iterable<CSSRule>,
  around: Surroundings,
): Generator<PageRule> {
  for (const rule of rules) {
    if (rule instanceof CSSStyleRule) {
      const selector = nestSelector(around.selector, rule.selectorText);

      yield {
        ...around,
        selector,
        style: rule.style,
      };

      yield* applyingRules(nestedIn(rule), { ...around, selector });
    } else if (areNestedDeclarations(rule)) {
      if (around.selector !== null) {
        yield {
          ...around,
          selector: around.selector,
          style: rule.style,
        };
      }
    } else if (rule instanceof CSSImportRule) {
      const { styleSheet, layerName, media } = rule;

      if (
        styleSheet &&
        !resets.test(layerName ?? "") &&
        matchMedia(media.mediaText).matches
      ) {
        yield* rulesOfSheet(styleSheet, {
          ...around,
          file: fileOf(styleSheet),
        });
      }
    } else if (rule instanceof CSSLayerBlockRule) {
      if (!resets.test(rule.name)) {
        yield* applyingRules(rule.cssRules, around);
      }
    } else if (rule instanceof CSSMediaRule) {
      if (matchMedia(rule.conditionText).matches) {
        yield* applyingRules(rule.cssRules, {
          ...around,
          conditions: [...around.conditions, `@media ${rule.conditionText}`],
        });
      }
    } else if (rule instanceof CSSSupportsRule) {
      if (CSS.supports(rule.conditionText)) {
        yield* applyingRules(rule.cssRules, {
          ...around,
          conditions: [...around.conditions, `@supports ${rule.conditionText}`],
        });
      }
    } else if (rule instanceof CSSContainerRule) {
      yield* applyingRules(rule.cssRules, {
        ...around,
        conditions: [...around.conditions, `@container ${rule.conditionText}`],
      });
    }
  }
}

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

  for (const sheet of sheetsOf(element)) {
    const rules = rulesOfSheet(sheet, {
      file: fileOf(sheet),
      selector: null,
      conditions: [],
    });

    for (const { file, selector, conditions, style } of rules) {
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
  }

  return matched;
}
