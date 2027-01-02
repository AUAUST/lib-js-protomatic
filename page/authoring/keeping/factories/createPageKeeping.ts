import { createPageStore } from "#page/authoring/keeping/factories/createPageStore.ts";
import type { Keeping } from "#page/authoring/keeping/types";

/**
 * Nothing of the browser is read either: what its author left there is theirs.
 */
export function createPageKeeping(): Keeping {
  return {
    browser: createPageStore(),
    tab: createPageStore(),
    isTrial: true,
  };
}
