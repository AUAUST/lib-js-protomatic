import { flatMap, join, map } from "@auaust/toolkit/array";

import type { StyledElement } from "#notes";
import type { FoundRules } from "#project/sources";

/**
 * All that sets the styles of an element.
 */
export function writeCode(
  { label, style }: StyledElement,
  { found }: FoundRules,
): string {
  return join(
    [
      label.replaceAll(".", " "),
      style,
      ...flatMap(found, ({ declarations }) => {
        return map(declarations, ({ text }) => text);
      }),
    ],
    " ",
  );
}
