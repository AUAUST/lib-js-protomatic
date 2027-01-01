import { filter, find } from "@auaust/toolkit/array";

import type { PageMeasure } from "#exchange";

/**
 * The one of `earlier` most like `page`.
 */
export function pickEarlier(
  page: PageMeasure,
  earlier: readonly PageMeasure[],
): PageMeasure | null {
  const alike = filter(earlier, ({ address }) => address === page.address);

  return (
    find(alike, ({ window }) => window.width === page.window.width) ??
    alike[0] ??
    earlier[0] ??
    null
  );
}
