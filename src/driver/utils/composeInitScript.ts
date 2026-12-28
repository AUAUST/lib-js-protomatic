import { join, map } from "@auaust/toolkit/array";

import { drivenKey } from "#driver/constants";

/**
 * Marks a page as driven, then runs each of the project's own scripts in its own
 * scope, as the browser tool does.
 */
export function composeInitScript(scripts: readonly string[]): string {
  return join(
    map([`globalThis.${drivenKey} = true;`, ...scripts], (script) => {
      return `(() => {\n${script}\n})();\n`;
    }),
    "",
  );
}
