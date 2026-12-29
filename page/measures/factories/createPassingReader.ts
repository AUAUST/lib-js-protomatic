import {
  filter,
  flatMap,
  map,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";
import {
  escapeRegExp,
  includes,
  raw,
  startsWith,
} from "@auaust/toolkit/string";

import { parentOf } from "#page/elements";
import { rulesAround, type PageRule } from "#page/sources";
import type { PassingRule } from "#exchange";
import type { PassingReader } from "#page/measures/apis";

const states = /(?<!\\):(?:hover|active|focus-visible|focus-within|focus|placeholder-shown|autofill|user-valid|user-invalid|valid|invalid)(?![\w-])/gu;

/**
 * Stands for what is taken out of a selector, wherever it stood.
 */
const any = ":is(*)";

const painted = /^--|color|shadow|outline|opacity|decoration|cursor|filter|background|transition|animation|transform|translate|scale|rotate|fill|stroke/u;

function isCustom(name: string): boolean {
  return startsWith(name, "--");
}

function isPassing({ selector, style }: PageRule): boolean {
  return style.length > 0 && new RegExp(states, "u").test(selector);
}

function withoutPseudo(selector: string, pseudo: string): string {
  return pseudo === "" ? selector : selector.replaceAll(pseudo, () => any);
}

/**
 * Whether a rule would select an element, its passing states holding or not.
 */
function mayMatch(element: Element, selector: string): boolean {
  return (
    element.matches(selector) ||
    element.matches(selector.replaceAll(states, () => any))
  );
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
function follow(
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

/**
 * Reads the page as it stands at one moment, each element once.
 */
export function createPassingReader(): PassingReader {
  const byRoot = new Map<Node, readonly PageRule[]>();

  const byElement = new Map<Element, readonly PageRule[]>();

  function rulesOf(element: Element): readonly PageRule[] {
    const root = element.getRootNode();

    return getOrSet(byRoot, root, () => {
      return [...rulesAround(element)];
    });
  }

  function passingOn(element: Element): readonly PageRule[] {
    return getOrSet(byElement, element, () => {
      return filter(filter(rulesOf(element), isPassing), ({ selector }) => {
        return mayMatch(element, selector);
      });
    });
  }

  function read(element: Element, pseudo: string): readonly PassingRule[] {
    const computed = getComputedStyle(element, pseudo || undefined);

    const own = pseudo === ""
      ? passingOn(element)
      : filter(filter(rulesOf(element), isPassing), ({ selector }) => {
          return (
            includes(selector, pseudo) &&
            mayMatch(element, withoutPseudo(selector, pseudo))
          );
        });

    const found = map(own, (rule) => {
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
        const names = filter([...rule.style], (name) => {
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

    const isFollowing = some(found, ({ names }) => {
      return some(names, (name) => startsWith(name, "--"));
    });

    const readers = isFollowing
      ? filter(rulesOf(element), ({ selector }) => {
          return (
            includes(selector, pseudo) &&
            element.matches(withoutPseudo(selector, pseudo))
          );
        })
      : [];

    return map(
      filter(found, ({ names }) => {
        return names.length > 0;
      }),
      ({ rule: { selector, style }, holder, isOwn, names }) => {
        return {
          selector,
          declarations: style.cssText,
          names: follow(names, readers),
          isOn: holder.matches(withoutPseudo(selector, isOwn ? pseudo : "")),
          isOwn,
        };
      },
    );
  }

  function shifting(): readonly string[] {
    return map(
      filter(
        filter(rulesOf(document.documentElement), isPassing),
        ({ selector, style }) => {
          return (
            some([...style], (name) => !painted.test(name)) &&
            document.querySelector(selector) !== null
          );
        },
      ),
      ({ selector }) => selector,
    );
  }

  return { read, shifting };
}
