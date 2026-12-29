import { join, map } from "@auaust/toolkit/array";

import type { Declaration } from "#project/sources";

/**
 * Each with its line where that is not the one told before it.
 */
export function writeDeclarations(
  declarations: readonly Declaration[],
): string {
  return join(
    map(declarations, ({ line, text }, index) => {
      const told = declarations[index - 1]?.line ?? line;

      return line === told ? text : `:${line} ${text}`;
    }),
    "; ",
  );
}
