import { flatMap, join, toDeduplicated, toSorted } from "@auaust/toolkit/array";
import { split, trim } from "@auaust/toolkit/string";

import { splitSelectors } from "#sources/utils/splitSelectors.ts";

const limit = 256;

function normalize(selector: string): string {
  return trim(
    selector
      .replaceAll(/\/\*[^]*?\*\//gu, "")
      .replaceAll(/'((?:\\.|[^'"\\])*)'/gu, '"$1"')
      .replaceAll(/\s+/gu, " ")
      .replaceAll(/ ?([>+~,]) ?/gu, "$1")
      .replaceAll(/([([=]) /gu, "$1")
      .replaceAll(/ ([)\]=])/gu, "$1")
      .replaceAll(/=([^"\]\s]+)\]/gu, '="$1"]')
      .replaceAll("(odd)", "(2n+1)")
      .replaceAll("(even)", "(2n)"),
  );
}

function endOfGroup(text: string, start: number): number {
  let depth = 1;

  for (let index = start; index < text.length; index += 1) {
    depth += { "(": 1, ")": -1 }[text.charAt(index)] ?? 0;

    if (depth === 0) {
      return index;
    }
  }

  return text.length;
}

function expand(selector: string): readonly string[] {
  const opening = ":is(";

  const at = selector.indexOf(opening);

  if (at === -1) {
    return [selector];
  }

  const start = at + opening.length;

  const end = endOfGroup(selector, start);

  return flatMap(splitSelectors(selector.slice(start, end)), (choice) => {
    return expand(
      `${selector.slice(0, at)}${choice}${selector.slice(end + 1)}`,
    );
  });
}

/**
 * The same text for selectors a build or the browser wrote otherwise: nested or
 * not, spaced or quoted differently.
 */
export function createSelectorKey(selector: string): string {
  const normal = normalize(selector);

  const choices = split(normal, ":is(").length > limit / 32
    ? [normal]
    : flatMap(splitSelectors(normal), expand);

  return join(toSorted(toDeduplicated(choices)), ",");
}
