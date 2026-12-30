import { filter, map, some } from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";
import { includes, startsWith } from "@auaust/toolkit/string";

import { parentOf } from "#page/reading/elements";
import { followNames } from "#page/reading/measures/utils/followNames.ts";
import { rulesAround, type PageRule } from "#page/reading/sources";
import type { PassingRule } from "#exchange";
import type { PassingReader } from "#page/reading/measures/apis";

const states = /(?<!\\):(?:hover|active|focus-visible|focus-within|focus|placeholder-shown|autofill|user-valid|user-invalid|valid|invalid)(?![\w-])/gu;

/**
 * Stands for what is taken out of a selector, wherever it stood.
 */
const any = ":is(*)";

/**
 * Stands for a state a selector asks not to hold.
 */
const none = ":is()";

const excluded = /:not\([^()]*\)/gu;

/**
 * A selector as if its passing states held, those it excludes not holding.
 */
function withStates(selector: string): string {
  return selector
    .replaceAll(excluded, (part) => part.replaceAll(states, () => none))
    .replaceAll(states, () => any);
}

const painted = /^--|color|shadow|outline|opacity|decoration|cursor|filter|background|transition|animation|transform|translate|scale|rotate|fill|stroke/u;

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
  return element.matches(selector) || element.matches(withStates(selector));
}

/**
 * Reads the page as it stands at one moment, each element once.
 */
export function createPassingReader(): PassingReader {
  const byRoot = new Map<Node, readonly PageRule[]>();

  const passingByRoot = new Map<Node, readonly PageRule[]>();

  const byElement = new Map<Element, readonly PageRule[]>();

  function rulesOf(element: Element): readonly PageRule[] {
    const root = element.getRootNode();

    return getOrSet(byRoot, root, () => {
      return [...rulesAround(element)];
    });
  }

  function passingAround(element: Element): readonly PageRule[] {
    return getOrSet(passingByRoot, element.getRootNode(), () => {
      return filter(rulesOf(element), isPassing);
    });
  }

  function passingOn(element: Element): readonly PageRule[] {
    return getOrSet(byElement, element, () => {
      return filter(passingAround(element), ({ selector }) => {
        return mayMatch(element, selector);
      });
    });
  }

  function read(element: Element, pseudo: string): readonly PassingRule[] {
    const computed = getComputedStyle(element, pseudo || undefined);

    const own = pseudo === ""
      ? passingOn(element)
      : filter(passingAround(element), ({ selector }) => {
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
          names: followNames(names, readers),
          isOn: holder.matches(withoutPseudo(selector, isOwn ? pseudo : "")),
          isOwn,
        };
      },
    );
  }

  function shifting(): readonly string[] {
    return map(
      filter(passingAround(document.documentElement), ({ selector, style }) => {
        return (
          some([...style], (name) => !painted.test(name)) &&
          document.querySelector(selector) !== null
        );
      }),
      ({ selector }) => selector,
    );
  }

  return { read, shifting };
}
