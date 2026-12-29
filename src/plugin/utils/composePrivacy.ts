import { filter, join, map } from "@auaust/toolkit/array";

import type { Privacy } from "#privacy";

/**
 * Has the layer's script find on its own element what the project keeps private,
 * as a page loading it by hand names it.
 */
export function composePrivacy({
  storage,
  elements,
  parameters,
}: Privacy): string {
  const named = filter(
    [
      ["privateStorage", storage],
      ["privateElements", elements],
      ["privateParameters", parameters],
    ] as const,
    ([, names]) => names.length > 0,
  );

  return join(
    map(named, ([key, names]) => {
      return `document.currentScript.dataset.${key} = ${JSON.stringify(JSON.stringify(names))};\n`;
    }),
    "",
  );
}
