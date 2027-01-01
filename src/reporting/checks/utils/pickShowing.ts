import { includes, map, toSorted } from "@auaust/toolkit/array";

import type { PageMeasure } from "#exchange";

/**
 * Of the pages showing the element of a comment, the one that knows it for
 * certain, then the one most like a page of `others`; `null` when none shows it.
 */
export function pickShowing(
  measures: readonly PageMeasure[],
  id: string,
  others: readonly PageMeasure[],
): PageMeasure | null {
  const addresses = map(others, ({ address }) => address);

  const places = map(others, ({ address, window }) => {
    return `${window.width} ${address}`;
  });

  function rank({ address, window, elements }: PageMeasure): number {
    const element = elements[id];

    if (!element) {
      return 0;
    }

    return (
      1 +
      (element.isByPlace ? 0 : 4) +
      (includes(addresses, address) ? 1 : 0) +
      (includes(places, `${window.width} ${address}`) ? 1 : 0)
    );
  }

  const [best] = toSorted(measures, (one, other) => rank(other) - rank(one));

  return best && rank(best) > 0 ? best : null;
}
