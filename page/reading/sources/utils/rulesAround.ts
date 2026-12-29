import { last } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { nestSelector } from "#exchange";
import { fileOf } from "#page/reading/sources/utils/fileOf.ts";
import { readCondition } from "#page/reading/sources/utils/readCondition.ts";
import { rulesIn } from "#page/reading/sources/utils/rulesIn.ts";
import { sheetsOf } from "#page/reading/sources/utils/sheetsOf.ts";
import type { PageRule, Surroundings } from "#page/reading/sources/types";

const resets = /(?:^|[^a-z])(?:reset|preflight|normalize)(?:[^a-z]|$)/iu;

/**
 * None in a browser older than nesting.
 */
function nestedIn(rule: CSSStyleRule): Iterable<CSSRule> {
  return "cssRules" in rule ? rule.cssRules : [];
}

function areNestedDeclarations(rule: CSSRule): rule is CSSNestedDeclarations {
  return (
    "CSSNestedDeclarations" in globalThis &&
    rule instanceof CSSNestedDeclarations
  );
}

function* rulesOfSheet(
  sheet: CSSStyleSheet,
  around: Surroundings,
): Generator<PageRule> {
  if (!resets.test(last(split(around.file ?? "", "/")) ?? "")) {
    yield* rulesAmong(rulesIn(sheet) ?? [], around);
  }
}

function* rulesOfRule(
  rule: CSSRule,
  around: Surroundings,
): Generator<PageRule> {
  if (rule instanceof CSSStyleRule) {
    const selector = nestSelector(around.selector, rule.selectorText);

    yield {
      ...around,
      selector,
      style: rule.style,
    };

    yield* rulesAmong(nestedIn(rule), { ...around, selector });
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
      yield* rulesAmong(rule.cssRules, around);
    }
  } else if (rule instanceof CSSConditionRule) {
    const condition = readCondition(rule);

    if (condition !== null) {
      yield* rulesAmong(rule.cssRules, {
        ...around,
        conditions: [...around.conditions, condition],
      });
    }
  }
}

function* rulesAmong(
  rules: Iterable<CSSRule>,
  around: Surroundings,
): Generator<PageRule> {
  for (const rule of rules) {
    yield* rulesOfRule(rule, around);
  }
}

/**
 * The rules of the style sheets applying where an element is, resets aside.
 */
export function* rulesAround(element: Element): Generator<PageRule> {
  for (const sheet of sheetsOf(element)) {
    yield* rulesOfSheet(sheet, {
      file: fileOf(sheet),
      selector: null,
      conditions: [],
    });
  }
}
