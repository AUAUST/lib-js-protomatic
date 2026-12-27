import { drivenKey } from "#driver/constants";

/**
 * Marks a page as driven, then runs each of the project's own scripts in its own
 * scope, as the browser tool does.
 */
export function composeInitScript(scripts: readonly string[]): string {
  return [`globalThis.${drivenKey} = true;`, ...scripts]
    .map((script) => `(() => {\n${script}\n})();\n`)
    .join("");
}
