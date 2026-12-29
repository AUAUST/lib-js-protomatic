import { join, map } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { splitSelectors } from "#exchange/utils/splitSelectors.ts";

/**
 * What a selector means inside a rule of selector `parent`.
 */
export function nestSelector(parent: string | null, selector: string): string {
  if (parent === null) {
    return selector;
  }

  const around = `:is(${parent})`;

  return join(
    map(splitSelectors(selector), (part) => {
      return includes(part, "&")
        ? part.replaceAll("&", () => around)
        : `${around} ${part}`;
    }),
    ", ",
  );
}
