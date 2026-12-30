import { filter, find, some } from "@auaust/toolkit/array";

import type { PageOffer } from "#page/features/sharing/types";

/**
 * Whether a page holds nothing more of its own and something for all changed
 * there since what it told before.
 */
export function hasSaved(before: PageOffer, now: PageOffer): boolean {
  return some(
    filter(now.actions, ({ isGathered }) => isGathered === true),
    ({ id, text }) => {
      const last = find(before.actions, (action) => action.id === id);

      return !last?.isGathered || last.text !== text;
    },
  );
}
