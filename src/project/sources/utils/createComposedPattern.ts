import { flatMap, join } from "@auaust/toolkit/array";
import { escapeRegExp, raw } from "@auaust/toolkit/string";

/**
 * Finds code that may write a name without holding it: a part of it beside a
 * value, or all of it as a word in quotes.
 */
export function createComposedPattern(name: string): RegExp {
  const cuts = flatMap(
    [...name.matchAll(/(?<=[\w)])[-_:]+(?=\w)/gu)],
    (cut) => {
      const start = escapeRegExp(name.slice(0, cut.index + cut[0].length));

      const end = escapeRegExp(name.slice(cut.index));

      return [
        raw`(?<![\w-])${start}(?:\$\{|\{[{%]|["'\x60]\s*(?:\+|\.concat|~))`,
        raw`(?:\}|\+\s*["'\x60])${end}(?![\w-])`,
      ];
    },
  );

  return new RegExp(
    join([raw`["'\x60]${escapeRegExp(name)}["'\x60]`, ...cuts], "|"),
    "u",
  );
}
