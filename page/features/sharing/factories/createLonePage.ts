import { toPromise } from "@auaust/toolkit/async";

import type { OpenPages } from "#page/features/sharing/apis";

/**
 * A page the others never hear of, nor hears them.
 */
export function createLonePage(): OpenPages {
  return {
    join() {},
    tell() {},
    tellChange() {},
    refresh() {},
    isAlone: () => true,
    held: () => [],
    save: () => toPromise(null),
  };
}
