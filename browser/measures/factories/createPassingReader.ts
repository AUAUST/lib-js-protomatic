import type { PassingRule } from "../../../src/checks/types/PassingRule.ts";
import { parentOf } from "../../elements/index.ts";
import { rulesAround, type PageRule } from "../../sources/index.ts";
import type { PassingReader } from "../apis/PassingReader.ts";

const states = /(?<!\\):(?:hover|active|focus-visible|focus-within|focus|placeholder-shown|autofill|user-valid|user-invalid|valid|invalid)(?![\w-])/gu;

/**
 * Stands for what is taken out of a selector, wherever it stood.
 */
const any = ":is(*)";

const painted = /^--|color|shadow|outline|opacity|decoration|cursor|filter|background|transition|animation|transform|translate|scale|rotate|fill|stroke/u;

function isPassing({ selector, style }: PageRule): boolean {
  return style.length > 0 && selector.search(states) !== -1;
}

function withoutPseudo(selector: string, pseudo: string): string {
  return pseudo === "" ? selector : selector.replaceAll(pseudo, any);
}

/**
 * Whether a rule would select an element, its passing states holding or not.
 */
function mayMatch(element: Element, selector: string): boolean {
  return (
    element.matches(selector) ||
    element.matches(selector.replaceAll(states, any))
  );
}

/**
 * The styles of a rule reading a custom property. One set through a shorthand
 * has no value of its own until computed, so it counts.
 */
function readersOf(name: string, { style }: PageRule): readonly string[] {
  const reading = new RegExp(
    String.raw`var\(\s*${name.replaceAll(/[^\w-]/gu, String.raw`\$&`)}\s*[,)]`,
    "u",
  );

  return reading.test(style.cssText)
    ? [...style].filter((reader) => {
        const value = style.getPropertyValue(reader);

        return value === "" || reading.test(value);
      })
    : [];
}

/**
 * Adds the styles reading custom properties among `names`, one through another.
 */
function follow(
  names: readonly string[],
  rules: readonly PageRule[],
): readonly string[] {
  const followed = new Set(names);

  for (const name of followed) {
    if (name.startsWith("--")) {
      for (const reader of rules.flatMap((rule) => readersOf(name, rule))) {
        followed.add(reader);
      }
    }
  }

  return [...followed];
}

/**
 * Reads the page as it stands at one moment, each element once.
 */
export function createPassingReader(): PassingReader {
  const byRoot = new Map<Node, readonly PageRule[]>();

  const byElement = new Map<Element, readonly PageRule[]>();

  function rulesOf(element: Element): readonly PageRule[] {
    const root = element.getRootNode();

    const rules = byRoot.get(root) ?? [...rulesAround(element)];

    byRoot.set(root, rules);

    return rules;
  }

  function passingOn(element: Element): readonly PageRule[] {
    const rules = (
      byElement.get(element) ??
      rulesOf(element)
        .filter(isPassing)
        .filter(({ selector }) => mayMatch(element, selector))
    );

    byElement.set(element, rules);

    return rules;
  }

  function read(element: Element, pseudo: string): readonly PassingRule[] {
    const computed = getComputedStyle(element, pseudo || undefined);

    const own = pseudo === ""
      ? passingOn(element)
      : rulesOf(element)
          .filter(isPassing)
          .filter(({ selector }) => {
            return (
              selector.includes(pseudo) &&
              mayMatch(element, withoutPseudo(selector, pseudo))
            );
          });

    const found = own.map((rule) => {
      return {
        rule,
        holder: element,
        isOwn: true,
        names: [...rule.style],
      };
    });

    for (
      let holder = pseudo === "" ? parentOf(element) : element;
      holder;
      holder = parentOf(holder)
    ) {
      const around = getComputedStyle(holder);

      for (const rule of passingOn(holder)) {
        const names = [...rule.style].filter((name) => {
          return (
            computed.getPropertyValue(name) === around.getPropertyValue(name)
          );
        });

        found.push({
          rule,
          holder,
          isOwn: false,
          names,
        });
      }
    }

    const isFollowing = found.some(({ names }) => {
      return names.some((name) => name.startsWith("--"));
    });

    const readers = isFollowing
      ? rulesOf(element).filter(({ selector }) => {
          return (
            selector.includes(pseudo) &&
            element.matches(withoutPseudo(selector, pseudo))
          );
        })
      : [];

    return found
      .filter(({ names }) => names.length > 0)
      .map(({ rule: { selector, style }, holder, isOwn, names }) => {
        return {
          selector,
          declarations: style.cssText,
          names: follow(names, readers),
          isOn: holder.matches(withoutPseudo(selector, isOwn ? pseudo : "")),
          isOwn,
        };
      });
  }

  function shifting(): readonly string[] {
    return rulesOf(document.documentElement)
      .filter(isPassing)
      .filter(({ selector, style }) => {
        return (
          [...style].some((name) => !painted.test(name)) &&
          document.querySelector(selector) !== null
        );
      })
      .map(({ selector }) => selector);
  }

  return { read, shifting };
}
