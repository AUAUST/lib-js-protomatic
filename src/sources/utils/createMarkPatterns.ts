import type { ElementNames } from "#sources/types";

interface MarkPattern {
  trait: string;
  pattern: RegExp;
}

function whole(name: string): string {
  return String.raw`(?<![\w-])${RegExp.escape(name)}(?![\w-])`;
}

function camel(name: string): string {
  return name
    .replace(/^data-/u, "")
    .replaceAll(/-(\w)/gu, (_, letter: string) => letter.toUpperCase());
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
            String.raw`\bid\s*[=:]\s*\{?["'\x60]${RegExp.escape(id)}["'\x60]|["'\x60][^"'\x60\n]{0,80}#${RegExp.escape(id)}(?![\w-])|getElementById\(["'\x60]${RegExp.escape(id)}["'\x60]`,
          ],
        ]),
    ...Object.entries(attributes).flatMap(([name, value]) => {
      const written = whole(name);

      return [
        ...(value === ""
          ? []
          : [
              [
                `${name}="${value}"`,
                String.raw`${written}\s*[=:]\s*\{?\\?["'\x60]?${RegExp.escape(value)}(?![\w-])`,
              ],
            ]),
        [name, String.raw`${written}|\bdataset\.${camel(name)}\b`],
      ];
    }),
    ...classes.map((name) => {
      return [
        `class ${name}`,
        String.raw`(?<=class[^\n]{0,300})${whole(name)}|(?<=["'\x60][^"'\x60\n]{0,80}\.)${RegExp.escape(name)}(?![\w(-])`,
      ];
    }),
    ...(tag.includes("-") ? [[`element ${tag}`, whole(tag)]] : []),
  ];

  return patterns.map(([trait = "", pattern = ""]) => {
    return { trait, pattern: new RegExp(pattern, "gu") };
  });
}
