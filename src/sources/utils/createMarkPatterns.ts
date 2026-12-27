interface Marks {
  tag: string;
  id: string;
  classes: readonly string[];
}

interface MarkPattern {
  trait: string;
  pattern: RegExp;
}

function whole(name: string): string {
  return String.raw`(?<![\w-])${RegExp.escape(name)}(?![\w-])`;
}

/**
 * How code writes the id, classes and tag of an element, the most telling first.
 */
export function createMarkPatterns({
  tag,
  id,
  classes,
}: Marks): readonly MarkPattern[] {
  return [
    ...(id === ""
      ? []
      : [
          {
            trait: `id ${id}`,
            pattern: new RegExp(
              String.raw`\bid\s*[=:]\s*\{?["'\x60]${RegExp.escape(id)}["'\x60]`,
              "gu",
            ),
          },
        ]),
    ...classes.map((name) => {
      return {
        trait: `class ${name}`,
        pattern: new RegExp(
          String.raw`(?<=class[^\n]{0,300})${whole(name)}`,
          "gu",
        ),
      };
    }),
    {
      trait: `tag ${tag}`,
      pattern: new RegExp(String.raw`<${RegExp.escape(tag)}(?![\w-])`, "gu"),
    },
  ];
}
