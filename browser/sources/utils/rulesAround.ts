import { nestSelector } from "../../../src/sources/utils/nestSelector.ts";
import { rulesIn, sheetsOf } from "./rulesIn.ts";

interface Surroundings {
  file: string | null;
  selector: string | null;
  conditions: readonly string[];
}

/**
 * A rule under conditions that hold, whatever it selects.
 */
export interface PageRule extends Surroundings {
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
    yield* rulesAmong(rulesIn(sheet) ?? [], around);
  }
}

function* rulesAmong(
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
    } else if (rule instanceof CSSMediaRule) {
      if (matchMedia(rule.conditionText).matches) {
        yield* rulesAmong(rule.cssRules, {
          ...around,
          conditions: [...around.conditions, `@media ${rule.conditionText}`],
        });
      }
    } else if (rule instanceof CSSSupportsRule) {
      if (CSS.supports(rule.conditionText)) {
        yield* rulesAmong(rule.cssRules, {
          ...around,
          conditions: [...around.conditions, `@supports ${rule.conditionText}`],
        });
      }
    } else if (rule instanceof CSSContainerRule) {
      yield* rulesAmong(rule.cssRules, {
        ...around,
        conditions: [...around.conditions, `@container ${rule.conditionText}`],
      });
    }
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
