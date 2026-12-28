import { flatMap, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import {
  escapeRegExp,
  includes,
  raw,
  toUpperCase,
} from "@auaust/toolkit/string";

import type { ElementNames } from "#sources/types";

interface MarkPattern {
  trait: string;
  pattern: RegExp;
}

function whole(name: string): string {
  return raw`(?<![\w-])${escapeRegExp(name)}(?![\w-])`;
}

function camel(name: string): string {
  return name
    .replace(/^data-/u, "")
    .replaceAll(/-(\w)/gu, (_, letter: string) => toUpperCase(letter));
}

/**
 * How code writes the names of an element, or selects it by them, the most
 * telling first. A plain tag names none.
 */
export function createMarkPatterns({
  tag,
  id,
  classes,
  attributes,
}: ElementNames): readonly MarkPattern[] {
  const patterns = [
    ...(id === ""
      ? []
      : [
          [
            `id ${id}`,
            raw`\bid\s*[=:]\s*\{?["'\x60]${escapeRegExp(id)}["'\x60]|["'\x60][^"'\x60\n]{0,80}#${escapeRegExp(id)}(?![\w-])|getElementById\(["'\x60]${escapeRegExp(id)}["'\x60]`,
          ],
        ]),
    ...flatMap(entries(attributes), ([name, value]) => {
      const written = whole(name);

      return [
        ...(value === ""
          ? []
          : [
              [
                `${name}="${value}"`,
                raw`${written}\s*[=:]\s*\{?\\?["'\x60]?${escapeRegExp(value)}(?![\w-])`,
              ],
            ]),
        [name, raw`${written}|\bdataset\.${camel(name)}\b`],
      ];
    }),
    ...map(classes, (name) => {
      return [
        `class ${name}`,
        raw`(?<=class[^\n]{0,300})${whole(name)}|(?<=["'\x60][^"'\x60\n]{0,80}\.)${escapeRegExp(name)}(?![\w(-])`,
      ];
    }),
    ...(includes(tag, "-") ? [[`element ${tag}`, whole(tag)]] : []),
  ];

  return map(patterns, ([trait = "", pattern = ""]) => {
    return { trait, pattern: new RegExp(pattern, "gu") };
  });
}
